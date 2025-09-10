const Certificate = require('../models/Certificate');
const User = require('../models/User');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

// @desc    Generate certificate
// @route   POST /api/certificates
// @access  Private/Admin
const generateCertificate = async (req, res, next) => {
  try {
    const { userId, module, moduleName, totalProblems } = req.body;

    const certificate = await Certificate.generateCertificate(
      userId,
      module,
      moduleName,
      totalProblems
    );

    res.status(201).json({
      success: true,
      data: certificate
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all certificates (admin only)
// @route   GET /api/certificates
// @access  Private/Admin
const getCertificates = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;

    const certificates = await Certificate.find()
      .populate('user', 'name email')
      .populate('issuedBy', 'name')
      .skip(startIndex)
      .limit(limit)
      .sort({ issueDate: -1 });

    const total = await Certificate.countDocuments();

    res.status(200).json({
      success: true,
      count: certificates.length,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      data: certificates
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single certificate
// @route   GET /api/certificates/:id
// @access  Private
const getCertificate = async (req, res, next) => {
  try {
    const certificate = await Certificate.findById(req.params.id)
      .populate('user', 'name email')
      .populate('issuedBy', 'name');

    if (!certificate) {
      return res.status(404).json({
        success: false,
        error: 'Certificate not found'
      });
    }

    // Check if user can view this certificate
    if (certificate.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to view this certificate'
      });
    }

    res.status(200).json({
      success: true,
      data: certificate
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify certificate (public)
// @route   GET /api/certificates/verify/:code
// @access  Public
const verifyCertificate = async (req, res, next) => {
  try {
    const certificate = await Certificate.verify(req.params.code);

    if (!certificate) {
      return res.status(404).json({
        success: false,
        error: 'Certificate not found or invalid'
      });
    }

    res.status(200).json({
      success: true,
      data: certificate
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Download certificate as PDF
// @route   GET /api/certificates/:id/download
// @access  Private
const downloadCertificate = async (req, res, next) => {
  try {
    const certificate = await Certificate.findById(req.params.id)
      .populate('user', 'name email')
      .populate('issuedBy', 'name');

    if (!certificate) {
      return res.status(404).json({
        success: false,
        error: 'Certificate not found'
      });
    }

    // Check if user can download this certificate
    if (certificate.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to download this certificate'
      });
    }

    // Generate PDF
    const pdfBuffer = await generatePDF(certificate);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=certificate-${certificate.certificateNumber}.pdf`);
    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};

// @desc    Get user certificates
// @route   GET /api/certificates/user
// @access  Private
const getUserCertificates = async (req, res, next) => {
  try {
    const certificates = await Certificate.getUserCertificates(req.user.id);

    res.status(200).json({
      success: true,
      count: certificates.length,
      data: certificates
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update certificate (admin only)
// @route   PUT /api/certificates/:id
// @access  Private/Admin
const updateCertificate = async (req, res, next) => {
  try {
    const certificate = await Certificate.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('user', 'name email');

    if (!certificate) {
      return res.status(404).json({
        success: false,
        error: 'Certificate not found'
      });
    }

    res.status(200).json({
      success: true,
      data: certificate
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete certificate (admin only)
// @route   DELETE /api/certificates/:id
// @access  Private/Admin
const deleteCertificate = async (req, res, next) => {
  try {
    const certificate = await Certificate.findById(req.params.id);

    if (!certificate) {
      return res.status(404).json({
        success: false,
        error: 'Certificate not found'
      });
    }

    await certificate.remove();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(error);
  }
};

// Helper function to generate PDF
const generatePDF = async (certificate) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        layout: 'landscape'
      });

      const chunks = [];
      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));

      // Set up the document
      const pageWidth = doc.page.width;
      const pageHeight = doc.page.height;

      // Background
      doc.rect(0, 0, pageWidth, pageHeight)
        .fill(certificate.design.backgroundColor || '#ffffff');

      // Border
      doc.rect(20, 20, pageWidth - 40, pageHeight - 40)
        .lineWidth(3)
        .stroke(certificate.design.accentColor || '#3b82f6');

      // Title
      doc.fontSize(48)
        .font('Helvetica-Bold')
        .fill(certificate.design.textColor || '#000000')
        .text(certificate.content.title || 'Certificate of Completion', pageWidth / 2, 100, {
          align: 'center'
        });

      // Subtitle
      if (certificate.content.subtitle) {
        doc.fontSize(24)
          .font('Helvetica')
          .text(certificate.content.subtitle, pageWidth / 2, 160, {
            align: 'center'
          });
      }

      // Main content
      doc.fontSize(18)
        .font('Helvetica')
        .text(`This is to certify that`, pageWidth / 2, 220, {
          align: 'center'
        });

      // Student name
      doc.fontSize(32)
        .font('Helvetica-Bold')
        .text(certificate.user.name, pageWidth / 2, 260, {
          align: 'center'
        });

      // Description
      doc.fontSize(16)
        .font('Helvetica')
        .text(`has successfully completed the ${certificate.moduleName} module`, pageWidth / 2, 310, {
          align: 'center'
        });

      // Completion details
      doc.fontSize(14)
        .text(`Completed ${certificate.completedProblems.length} out of ${certificate.totalProblems} problems`, pageWidth / 2, 350, {
          align: 'center'
        });

      doc.text(`Completion Rate: ${certificate.completionPercentage}%`, pageWidth / 2, 370, {
        align: 'center'
      });

      // Issue date
      doc.fontSize(12)
        .text(`Issued on: ${new Date(certificate.issueDate).toLocaleDateString()}`, pageWidth / 2, 420, {
          align: 'center'
        });

      // Certificate number
      doc.fontSize(10)
        .text(`Certificate #: ${certificate.certificateNumber}`, pageWidth / 2, 440, {
          align: 'center'
        });

      // Verification code
      doc.fontSize(10)
        .text(`Verification Code: ${certificate.verificationCode}`, pageWidth / 2, 460, {
          align: 'center'
        });

      // Signatures
      const signatureY = 520;
      const signatureSpacing = 200;

      // HOD Signature
      if (certificate.signatures.hod) {
        doc.fontSize(12)
          .text('Head of Department', 150, signatureY, {
            align: 'center'
          });
        doc.fontSize(10)
          .text(certificate.signatures.hod.name, 150, signatureY + 20, {
            align: 'center'
          });
      }

      // Principal Signature
      if (certificate.signatures.principal) {
        doc.fontSize(12)
          .text('Principal', pageWidth / 2, signatureY, {
            align: 'center'
          });
        doc.fontSize(10)
          .text(certificate.signatures.principal.name, pageWidth / 2, signatureY + 20, {
            align: 'center'
          });
      }

      // Instructor Signature
      if (certificate.signatures.instructor) {
        doc.fontSize(12)
          .text('Instructor', pageWidth - 150, signatureY, {
            align: 'center'
          });
        doc.fontSize(10)
          .text(certificate.signatures.instructor.name, pageWidth - 150, signatureY + 20, {
            align: 'center'
          });
      }

      // Watermark
      doc.fontSize(60)
        .font('Helvetica')
        .fill('rgba(0,0,0,0.1)')
        .text('CERTIFIED', pageWidth / 2, pageHeight / 2, {
          align: 'center',
          angle: 45
        });

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = {
  generateCertificate,
  getCertificates,
  getCertificate,
  verifyCertificate,
  downloadCertificate,
  getUserCertificates,
  updateCertificate,
  deleteCertificate
};
