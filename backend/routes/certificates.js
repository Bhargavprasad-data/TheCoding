const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const {
  generateCertificate,
  getCertificates,
  getCertificate,
  verifyCertificate,
  downloadCertificate,
  getUserCertificates,
  updateCertificate,
  deleteCertificate
} = require('../controllers/certificates');

const router = express.Router();

// Public routes
router.get('/verify/:code', verifyCertificate);

// Protected routes
router.use(protect);

router.get('/user', getUserCertificates);
router.get('/:id', getCertificate);
router.get('/:id/download', downloadCertificate);

// Admin routes
router.use(authorize('admin'));

router.route('/')
  .get(getCertificates)
  .post(generateCertificate);

router.route('/:id')
  .put(updateCertificate)
  .delete(deleteCertificate);

module.exports = router;
