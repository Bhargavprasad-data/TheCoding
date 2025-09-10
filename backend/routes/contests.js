const express = require('express');
const { protect, authorize, optionalAuth } = require('../middleware/auth');
const {
  getContests,
  getContest,
  createContest,
  updateContest,
  deleteContest,
  registerForContest,
  getContestLeaderboard,
  getContestProblems,
  getContestParticipants,
  getUpcomingContests,
  getOngoingContests,
  getPastContests,
  searchContests
} = require('../controllers/contests');

const router = express.Router();

// Public routes (with optional auth)
router.get('/', optionalAuth, getContests);
router.get('/upcoming', optionalAuth, getUpcomingContests);
router.get('/ongoing', optionalAuth, getOngoingContests);
router.get('/past', optionalAuth, getPastContests);
router.get('/search', optionalAuth, searchContests);
router.get('/:id', optionalAuth, getContest);
router.get('/:id/problems', optionalAuth, getContestProblems);
router.get('/:id/leaderboard', optionalAuth, getContestLeaderboard);

// Protected routes
router.use(protect);

router.post('/:id/register', registerForContest);
router.get('/:id/participants', getContestParticipants);

// Admin/Faculty routes
router.use(authorize('admin', 'faculty'));

router.route('/')
  .post(createContest);

router.route('/:id')
  .put(updateContest)
  .delete(deleteContest);

module.exports = router;
