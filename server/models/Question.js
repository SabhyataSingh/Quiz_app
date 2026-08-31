const mongoose = require('mongoose');

const QuestionSchema = new mongoose.Schema(
  {
    question: {
      en: { type: String, required: true, trim: true },
      hi: { type: String, required: true, trim: true },
    },
    options: {
      type: [String],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length === 4,
        message: 'A question must have exactly 4 options.',
      },
    },
    correctAnswer: {
      type: Number,
      required: true,
      min: 0,
      max: 3,
    },
    category: { type: String, required: true, trim: true, lowercase: true },
    // "profile" preserves the existing app's audience segmentation (kids / student / adult)
    profile: {
      type: String,
      required: true,
      enum: ['kids', 'student', 'adult'],
    },
    difficulty: {
      type: String,
      required: true,
      enum: ['easy', 'medium', 'hard'],
      default: 'easy',
    },
    explanation: { type: String, trim: true, default: '' },
    source: {
      type: String,
      enum: ['seed', 'ai', 'manual'],
      default: 'manual',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Question', QuestionSchema);
