const express = require('express');
const router = express.Router();
const {
  getQuestions,
  getQuestionById,
  getQuestionsByCategory,
  getCategoriesForProfile,
  createQuestion,
} = require('../controllers/questionController');

router.get('/categories/:profile', getCategoriesForProfile);
router.get('/category/:category', getQuestionsByCategory);
router.get('/:id', getQuestionById);
router.get('/', getQuestions);
router.post('/', createQuestion);

module.exports = router;
