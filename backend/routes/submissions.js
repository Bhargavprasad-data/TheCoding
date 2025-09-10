const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const {
  submitCode,
  getSubmissions,
  getSubmission,
  getUserSubmissions,
  getRecentSubmissions,
  getSubmissionStats,
  runCode
} = require('../controllers/submissions');

const router = express.Router();

// All routes are protected
router.use(protect);

// Submission routes
router.post('/submit', submitCode);
router.post('/run', runCode);
router.get('/user', getUserSubmissions);
router.get('/recent', getRecentSubmissions);
router.get('/stats', getSubmissionStats);
router.get('/:id', getSubmission);

// Admin routes
router.use(authorize('admin'));
router.get('/', getSubmissions);

module.exports = router;
