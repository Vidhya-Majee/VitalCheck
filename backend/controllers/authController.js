const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const HealthRecord = require('../models/HealthRecord');

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  isGuest: Boolean(user.isGuest),
  guestChecksUsed: user.guestChecksUsed || 0,
  profile: user.profile || {},
});

// Signup
exports.signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({ name, email, password: hashedPassword });
    await user.save();

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: formatUser(user),
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
};

// Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({
      message: 'Login successful',
      token,
      user: formatUser(user),
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
};

// 1-Click Guest Demo Login (1 free screening per guest)
exports.demoLogin = async (req, res) => {
  try {
    const { guestId } = req.body || {};
    let user = null;

    if (guestId) {
      user = await User.findOne({ _id: guestId, isGuest: true }).catch(() => null);
    }

    if (!user) {
      const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const guestEmail = `guest-${uniqueSuffix}@demo.vitalcheck.app`;
      const hashedPassword = await bcrypt.hash(`GuestDemo#${uniqueSuffix}`, 10);
      user = new User({
        name: 'Guest Explorer',
        email: guestEmail,
        password: hashedPassword,
        isGuest: true,
        guestChecksUsed: 0,
        profile: {
          ageBracket: 5,
          sex: 1,
          heightCm: 172,
          weightKg: 74,
          targetBmi: 24,
          weeklyExerciseGoal: 150,
          reminderFrequency: 'monthly',
        },
      });
      await user.save();

      const now = Date.now();
      const baseSample = {
        HighBP: 0, HighChol: 0, CholCheck: 1, BMI: 25, Smoker: 0,
        Stroke: 0, HeartDiseaseorAttack: 0, Diabetes: 0, PhysActivity: 1,
        Fruits: 1, Veggies: 1, HvyAlcoholConsump: 0, AnyHealthcare: 1,
        NoDocbcCost: 0, GenHlth: 2, MentHlth: 1, PhysHlth: 0, DiffWalk: 0,
        Sex: 1, Age: 5, Education: 5, Income: 6,
      };
      await HealthRecord.insertMany([
        {
          userId: user._id,
          diseaseType: 'diabetes',
          inputData: { ...baseSample, BMI: 29, PhysActivity: 0, HighBP: 1, GenHlth: 3 },
          prediction: 1,
          probability: 0.54,
          category: 'Moderate Risk',
          baselineRisk: 7.5,
          createdAt: new Date(now - 10 * 86400000),
        },
        {
          userId: user._id,
          diseaseType: 'heart',
          inputData: { ...baseSample, BMI: 24, PhysActivity: 1, HighBP: 0, GenHlth: 2 },
          prediction: 0,
          probability: 0.19,
          category: 'Low Risk',
          baselineRisk: 2.2,
          createdAt: new Date(now - 3 * 86400000),
        },
      ]);
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({
      message: 'Demo login successful',
      token,
      user: formatUser(user),
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
};

// Get Profile & Goals
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user: formatUser(user) });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
};

// Update Profile & Goals
exports.updateProfile = async (req, res) => {
  try {
    const { name, profile } = req.body;
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (name && typeof name === 'string' && name.trim()) {
      user.name = name.trim();
    }
    if (profile && typeof profile === 'object') {
      user.profile = {
        ...user.profile?.toObject?.(),
        ...profile,
      };
    }

    await user.save();
    res.json({ message: 'Profile updated', user: formatUser(user) });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
};
