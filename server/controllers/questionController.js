const Question = require('../models/Question');

// GET /api/questions?profile=&category=&difficulty=&count=
async function getQuestions(req, res, next) {
  try {
    const { profile, category, difficulty, count } = req.query;

    const filter = {};

    // Profile: kids / student / adult
    if (profile && profile.toLowerCase() !== 'all') {
      filter.profile = profile.toLowerCase();
    }

    // Category
    if (category && category.toLowerCase() !== 'all') {
      filter.category = category.toLowerCase();
    }

    // Difficulty
    if (difficulty) {
      const d = difficulty.toLowerCase();

      if (d === 'easy') {
        filter.difficulty = 'easy';
      } else if (d === 'medium') {
        filter.difficulty = {
          $in: ['easy', 'medium'],
        };
      }
      // hard = all difficulties
    }

    console.log('--------------------------------');
    console.log('GET QUESTIONS');
    console.log('Query:', req.query);
    console.log('Filter:', filter);

    const questions = await Question.find(filter).lean();

    console.log('Questions found:', questions.length);
    console.log('--------------------------------');

    const shuffled = fisherYatesShuffle(questions);

    const parsedCount = parseInt(count, 10);
    const limit = Math.min(
      Math.max(Number.isNaN(parsedCount) ? 0 : parsedCount, 0),
      100
    );

    const sliced = limit
      ? shuffled.slice(0, limit)
      : shuffled;

    res.json({
      success: true,
      count: sliced.length,
      questions: sliced,
    });

  } catch (err) {
    next(err);
  }
}

// GET /api/questions/:id
async function getQuestionById(req, res, next) {
  try {
    const question = await Question.findById(req.params.id).lean();
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }
    res.json({ success: true, question });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid question id' });
    }
    next(err);
  }
}

// GET /api/questions/category/:category?profile=&difficulty=
async function getQuestionsByCategory(req, res, next) {
  try {
    const { category } = req.params;
    const { profile, difficulty } = req.query;

    const filter = { category: category.toLowerCase() };
    if (profile) filter.profile = profile;
    if (difficulty === 'easy') filter.difficulty = 'easy';
    else if (difficulty === 'medium') filter.difficulty = { $in: ['easy', 'medium'] };

    const questions = await Question.find(filter).lean();
    res.json({ success: true, count: questions.length, questions });
  } catch (err) {
    next(err);
  }
}

// GET /api/questions/categories/:profile - list distinct categories for a profile
// (small helper endpoint so the frontend can rebuild the category dropdown,
// equivalent to the original app's populateCategories())
async function getCategoriesForProfile(req, res, next) {
  try {
    const { profile } = req.params;
    const categories = await Question.distinct('category', { profile });
    res.json({ success: true, profile, categories: categories.sort() });
  } catch (err) {
    next(err);
  }
}

// POST /api/questions
async function createQuestion(req, res, next) {
  try {
    const { question, options, correctAnswer, category, profile, difficulty, explanation } = req.body;

    if (!question?.en || !question?.hi) {
      return res.status(400).json({ success: false, message: 'question.en and question.hi are required' });
    }
    if (!Array.isArray(options) || options.length !== 4) {
      return res.status(400).json({ success: false, message: 'options must be an array of exactly 4 strings' });
    }
    if (typeof correctAnswer !== 'number' || correctAnswer < 0 || correctAnswer > 3) {
      return res.status(400).json({ success: false, message: 'correctAnswer must be an integer between 0 and 3' });
    }
    if (!category || !profile) {
      return res.status(400).json({ success: false, message: 'category and profile are required' });
    }

    const created = await Question.create({
      question,
      options,
      correctAnswer,
      category: category.toLowerCase(),
      profile,
      difficulty: difficulty || 'easy',
      explanation: explanation || '',
      source: 'manual',
    });

    res.status(201).json({ success: true, question: created });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ success: false, message: err.message });
    }
    next(err);
  }
}

function fisherYatesShuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

module.exports = {
  getQuestions,
  getQuestionById,
  getQuestionsByCategory,
  getCategoriesForProfile,
  createQuestion,
};
