const express = require('express');
const router = express.Router();
const { createQuizAttempt } = require('../controllers/quizAttemptController');

router.post('/', createQuizAttempt);

module.exports = router;
