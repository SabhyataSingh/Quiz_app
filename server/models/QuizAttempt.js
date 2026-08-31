const mongoose = require('mongoose');

const AnswerSchema = new mongoose.Schema(
  {
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
    selectedIndex: { type: Number },
    correctIndex: { type: Number },
    isCorrect: { type: Boolean, required: true },
  },
  { _id: false }
);

const QuizAttemptSchema = new mongoose.Schema(
  {
    playerName: { type: String, trim: true, default: 'Guest' },
    profile: { type: String, enum: ['kids', 'student', 'adult'], required: true },
    category: { type: String, required: true, trim: true },
    language: { type: String, default: 'en-hi' }, // app always shows bilingual EN/HI
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], required: true },
    score: { type: Number, required: true, min: 0 },
    totalQuestions: { type: Number, required: true, min: 1 },
    answers: { type: [AnswerSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('QuizAttempt', QuizAttemptSchema);
