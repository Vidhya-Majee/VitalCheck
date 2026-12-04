const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  isGuest: {
    type: Boolean,
    default: false,
  },
  guestChecksUsed: {
    type: Number,
    default: 0,
  },
  profile: {
    ageBracket: { type: Number, min: 1, max: 13, default: 5 },
    sex: { type: Number, min: 0, max: 1, default: 1 },
    heightCm: { type: Number, min: 80, max: 250, default: 170 },
    weightKg: { type: Number, min: 20, max: 300, default: 70 },
    targetBmi: { type: Number, min: 15, max: 45, default: 23 },
    weeklyExerciseGoal: { type: Number, min: 0, max: 1000, default: 150 },
    reminderFrequency: {
      type: String,
      enum: ['off', 'weekly', 'monthly'],
      default: 'monthly',
    },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('User', userSchema);
