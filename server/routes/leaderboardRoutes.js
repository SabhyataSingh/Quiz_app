const express = require('express');
const router = express.Router();
const { getLeaderboard } = require('../controllers/quizAttemptController');

router.get('/', getLeaderboard);

module.exports = router;
