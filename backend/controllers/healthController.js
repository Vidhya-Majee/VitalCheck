const axios = require('axios');
const HealthRecord = require('../models/HealthRecord');
const User = require('../models/User');

const SUPPORTED_DISEASES = ['diabetes', 'heart'];

function buildRuleBasedCoachPlan({ diseaseType, category, inputData }) {
  const plan = [];

  if (inputData?.PhysActivity === 0) {
    plan.push({ day: 'Day 1–2', focus: 'Movement Kickstart', action: 'Take two 15-minute brisk walks after meals to improve glucose uptake and vascular flow.' });
  } else {
    plan.push({ day: 'Day 1–2', focus: 'Maintain Cardio', action: 'Keep up 30 minutes of moderate movement and add 5 minutes of light mobility stretching.' });
  }

  if (inputData?.Fruits === 0 || inputData?.Veggies === 0) {
    plan.push({ day: 'Day 3–4', focus: 'Plate Upgrade', action: 'Add 1 serving of leafy greens and 1 whole fruit daily; swap refined snacks for nuts or yogurt.' });
  } else {
    plan.push({ day: 'Day 3–4', focus: 'Sodium & Sugar Balance', action: 'Limit added sugars and keep sodium under 2,000 mg/day with home-cooked whole foods.' });
  }

  if (inputData?.Smoker === 1) {
    plan.push({ day: 'Day 5', focus: 'Smoke-Free Milestone', action: 'Delay cravings by 10 minutes with deep breathing or water, and identify your top trigger.' });
  } else if (inputData?.BMI >= 25) {
    plan.push({ day: 'Day 5', focus: 'Portion & Hydration', action: 'Drink 2L of water and aim for half your plate to be non-starchy vegetables at lunch and dinner.' });
  } else {
    plan.push({ day: 'Day 5', focus: 'Sleep & Recovery', action: 'Target 7–8 hours of consistent sleep to support healthy blood pressure and insulin sensitivity.' });
  }

  if (inputData?.HighBP === 1 || inputData?.HighChol === 1 || category === 'High Risk') {
    plan.push({ day: 'Day 6–7', focus: 'Clinical Check-In', action: `Log a home blood pressure reading and schedule a preventive ${diseaseType} screening with your doctor.` });
  } else {
    plan.push({ day: 'Day 6–7', focus: 'Weekly Review', action: 'Reflect on energy levels, log another VitalCheck screening next month, and celebrate consistency.' });
  }

  return {
    source: 'clinical-rules',
    summary: `7-day preventive routine tailored for your ${category.toLowerCase()} ${diseaseType} screening.`,
    days: plan,
  };
}

exports.submitHealthData = async (req, res) => {
  try {
    const { diseaseType, inputData, save = true } = req.body;

    if (!diseaseType || !inputData) {
      return res.status(400).json({ error: 'diseaseType and inputData are required' });
    }

    if (!SUPPORTED_DISEASES.includes(diseaseType)) {
      return res.status(400).json({ error: 'diseaseType must be "diabetes" or "heart"' });
    }

    let user = null;
    if (save !== false && req.userId) {
      user = await User.findById(req.userId);
      if (user?.isGuest && (user.guestChecksUsed || 0) >= 1) {
        return res.status(403).json({
          error: 'Guest demo allows only 1 screening. Please create a free account to check again.',
          code: 'GUEST_LIMIT_REACHED',
        });
      }
    }

    const flaskUrl = `${process.env.FLASK_API_URL}/predict/${diseaseType}`;
    const flaskResponse = await axios.post(flaskUrl, inputData);

    const { prediction, probability, category, featureImportance, baselineRisk } = flaskResponse.data;

    let savedRecord = null;
    if (save !== false) {
      savedRecord = new HealthRecord({
        userId: req.userId,
        diseaseType,
        inputData,
        prediction,
        probability,
        category,
        featureImportance: featureImportance || [],
        baselineRisk: baselineRisk ?? null,
      });
      await savedRecord.save();

      if (user?.isGuest) {
        user.guestChecksUsed = (user.guestChecksUsed || 0) + 1;
        await user.save();
      }
    }

    res.status(save !== false ? 201 : 200).json({
      message: save !== false ? 'Prediction saved successfully' : 'Simulation complete',
      guestChecksUsed: user?.isGuest ? user.guestChecksUsed : undefined,
      result: {
        _id: savedRecord?._id,
        prediction,
        probability,
        category,
        featureImportance,
        baselineRisk,
      },
    });
  } catch (err) {
    if (err.response) {
      return res.status(err.response.status).json({ error: err.response.data.error || 'Flask API error' });
    }
    res.status(500).json({ error: 'Server error', details: err.message });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const records = await HealthRecord.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json({ history: records });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
};

exports.deleteRecord = async (req, res) => {
  try {
    const deleted = await HealthRecord.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });
    if (!deleted) {
      return res.status(404).json({ error: 'Record not found' });
    }
    res.json({ message: 'Record deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
};

exports.getCoachPlan = async (req, res) => {
  try {
    const { diseaseType, category, probability, inputData } = req.body;
    if (!diseaseType || !category) {
      return res.status(400).json({ error: 'diseaseType and category are required' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.json(buildRuleBasedCoachPlan({ diseaseType, category, inputData }));
    }

    const prompt = `You are a concise preventive-health coach (not a doctor). A user completed a ${diseaseType} risk screening with result "${category}" (${Math.round((probability || 0) * 100)}% probability). Key indicators: BMI=${inputData?.BMI}, HighBP=${inputData?.HighBP}, HighChol=${inputData?.HighChol}, Smoker=${inputData?.Smoker}, PhysActivity=${inputData?.PhysActivity}, GenHlth=${inputData?.GenHlth}/5. Respond ONLY with valid JSON: {"summary":"1 sentence","days":[{"day":"Day 1–2","focus":"2-3 words","action":"1 practical sentence"},{"day":"Day 3–4","focus":"...","action":"..."},{"day":"Day 5","focus":"...","action":"..."},{"day":"Day 6–7","focus":"...","action":"..."}]}.`;

    const geminiRes = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json' },
      },
      { timeout: 12000 }
    );

    const text = geminiRes.data?.candidates?.[0]?.content?.parts?.[0]?.text;
    const parsed = JSON.parse(text);
    return res.json({ source: 'gemini', ...parsed });
  } catch (err) {
    // Fallback cleanly if Gemini fails or times out
    return res.json(buildRuleBasedCoachPlan(req.body));
  }
};
