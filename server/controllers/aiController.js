const { generateQuizQuestions } = require('../services/geminiService');
const Question = require('../models/Question');

const VALID_PROFILES = ['kids', 'student', 'adult'];
const VALID_DIFFICULTIES = ['easy', 'medium', 'hard'];

// POST /api/ai/generate-questions
// Body: { topic, difficulty, count, profile, persist? }
async function generateQuestions(req, res, next) {
  try {
    const { topic, difficulty, count, profile, persist } = req.body;

    if (!topic || typeof topic !== 'string' || topic.trim().length < 3) {
      return res.status(400).json({ success: false, message: 'Please provide a valid topic (at least 3 characters).' });
    }
    const cleanDifficulty = VALID_DIFFICULTIES.includes(difficulty) ? difficulty : 'easy';
    const cleanProfile = VALID_PROFILES.includes(profile) ? profile : 'student';
    const cleanCount = Math.min(Math.max(parseInt(count, 10) || 10, 4), 30);

    const questions = await generateQuizQuestions({
      topic: topic.trim(),
      difficulty: cleanDifficulty,
      count: cleanCount,
      profile: cleanProfile,
    });

    // Shape questions for the frontend the same way seeded/DB questions are shaped
    const shaped = questions.map((q) => ({
      ...q,
      category: `ai:${topic.trim().toLowerCase()}`,
      profile: cleanProfile,
      explanation: '',
    }));

    if (persist) {
      await Question.insertMany(
        shaped.map((q) => ({ ...q, source: 'ai' }))
      );
    }

    res.json({ success: true, count: shaped.length, questions: shaped });
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ success: false, message: err.message });
    }
    next(err);
  }
}

module.exports = { generateQuestions };
