const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const {
  getDashboardStats,
  getSystemStats,
  manageUsers,
  manageProblems,
  manageContests,
  manageCertificates,
  uploadSignature,
  getSystemLogs,
  backupDatabase
} = require('../controllers/admin');

const router = express.Router();

// All routes require admin access
router.use(protect);
router.use(authorize('admin'));

// Dashboard and stats
router.get('/dashboard', getDashboardStats);
router.get('/stats', getSystemStats);
router.get('/logs', getSystemLogs);

// User management
router.get('/users', manageUsers.getUsers);
router.put('/users/:id', manageUsers.updateUser);
router.delete('/users/:id', manageUsers.deleteUser);

// Problem management
router.get('/problems', manageProblems.getProblems);
router.post('/problems', manageProblems.createProblem);
router.put('/problems/:id', manageProblems.updateProblem);
router.delete('/problems/:id', manageProblems.deleteProblem);

// Contest management
router.get('/contests', manageContests.getContests);
router.post('/contests', manageContests.createContest);
router.put('/contests/:id', manageContests.updateContest);
router.delete('/contests/:id', manageContests.deleteContest);

// Certificate management
router.get('/certificates', manageCertificates.getCertificates);
router.post('/certificates', manageCertificates.generateCertificate);
router.put('/certificates/:id', manageCertificates.updateCertificate);
router.delete('/certificates/:id', manageCertificates.deleteCertificate);

// File uploads
router.post('/upload/signature', uploadSignature);

// System operations
router.post('/backup', backupDatabase);

module.exports = router;
