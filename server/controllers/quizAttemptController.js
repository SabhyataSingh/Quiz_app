const QuizAttempt = require('../models/QuizAttempt');

// POST /api/quiz-attempts
async function createQuizAttempt(req, res, next) {
  try {
    const {
      playerName,
      profile,
      category,
      language,
      difficulty,
      score,
      totalQuestions,
      answers,
    } = req.body;

    if (!profile || !category || !difficulty) {
      return res.status(400).json({ success: false, message: 'profile, category and difficulty are required' });
    }
    if (typeof score !== 'number' || typeof totalQuestions !== 'number' || totalQuestions < 1) {
      return res.status(400).json({ success: false, message: 'score and totalQuestions must be numbers' });
    }

    const attempt = await QuizAttempt.create({
      playerName: playerName || 'Guest',
      profile,
      category,
      language: language || 'en-hi',
      difficulty,
      score,
      totalQuestions,
      answers: Array.isArray(answers) ? answers : [],
    });

    res.status(201).json({ success: true, attempt });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ success: false, message: err.message });
    }
    next(err);
  }
}

// GET /api/leaderboard?profile=&category=&limit=
async function getLeaderboard(req, res, next) {
  try {
    const { profile, category, limit } = req.query;
    const filter = {};
    if (profile) filter.profile = profile;
    if (category && category !== 'all') filter.category = category;

    const max = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);

    const attempts = await QuizAttempt.find(filter)
      .sort({ score: -1, createdAt: 1 })
      .limit(max)
      .lean();

    res.json({ success: true, count: attempts.length, leaderboard: attempts });
  } catch (err) {
    next(err);
  }
}

module.exports = { createQuizAttempt, getLeaderboard };
