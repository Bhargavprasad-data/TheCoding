const express = require('express');
const { protect, authorize, optionalAuth } = require('../middleware/auth');
const {
  getProblems,
  getProblem,
  createProblem,
  updateProblem,
  deleteProblem,
  searchProblems,
  getProblemsByDifficulty,
  getProblemsByCategory,
  getProblemStats,
  getProblemSubmissions
} = require('../controllers/problems');

const router = express.Router();

// Public routes (with optional auth)
router.get('/', optionalAuth, getProblems);
router.get('/search', optionalAuth, searchProblems);
router.get('/difficulty/:difficulty', optionalAuth, getProblemsByDifficulty);
router.get('/category/:category', optionalAuth, getProblemsByCategory);
router.get('/:id', optionalAuth, getProblem);
router.get('/:id/stats', optionalAuth, getProblemStats);
router.get('/:id/submissions', optionalAuth, getProblemSubmissions);

// Protected routes (admin/faculty only)
router.use(protect);
router.use(authorize('admin', 'faculty'));

router.route('/')
  .post(createProblem);

router.route('/:id')
  .put(updateProblem)
  .delete(deleteProblem);

module.exports = router;
