const express = require('express');
const { optionalAuth } = require('../middleware/auth');
const { getGlobalLeaderboard } = require('../controllers/leaderboard');

const router = express.Router();

// Public leaderboard
router.get('/', optionalAuth, getGlobalLeaderboard);

module.exports = router;


