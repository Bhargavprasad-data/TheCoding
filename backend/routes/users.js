const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const {
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  getUserProfile,
  getUserStats,
  getUserSubmissions,
  getUserCertificates
} = require('../controllers/users');

const router = express.Router();

// All routes are protected
router.use(protect);

// User profile routes
router.get('/profile', getUserProfile);
router.get('/stats', getUserStats);
router.get('/submissions', getUserSubmissions);
router.get('/certificates', getUserCertificates);

// Admin routes
router.use(authorize('admin'));

router.route('/')
  .get(getUsers);

router.route('/:id')
  .get(getUser)
  .put(updateUser)
  .delete(deleteUser);

module.exports = router;
