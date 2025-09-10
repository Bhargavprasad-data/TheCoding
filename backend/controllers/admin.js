const User = require('../models/User');
const Problem = require('../models/Problem');
const Contest = require('../models/Contest');
const Certificate = require('../models/Certificate');
const Submission = require('../models/Submission');
const multer = require('multer');
const path = require('path');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/signatures/');
  },
  filename: function (req, file, cb) {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: function (req, file, cb) {
    const filetypes = /jpeg|jpg|png|gif/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

// @desc    Get dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalProblems,
      totalContests,
      totalSubmissions,
      totalCertificates,
      recentSubmissions,
      userStats,
      problemStats
    ] = await Promise.all([
      User.countDocuments(),
      Problem.countDocuments(),
      Contest.countDocuments(),
      Submission.countDocuments(),
      Certificate.countDocuments(),
      Submission.find().sort({ createdAt: -1 }).limit(5).populate('user', 'name').populate('problem', 'title'),
      User.aggregate([
        {
          $group: {
            _id: '$role',
            count: { $sum: 1 }
          }
        }
      ]),
      Problem.aggregate([
        {
          $group: {
            _id: '$difficulty',
            count: { $sum: 1 }
          }
        }
      ])
    ]);

    const stats = {
      totalUsers,
      totalProblems,
      totalContests,
      totalSubmissions,
      totalCertificates,
      recentSubmissions,
      userStats: userStats.reduce((acc, stat) => {
        acc[stat._id] = stat.count;
        return acc;
      }, {}),
      problemStats: problemStats.reduce((acc, stat) => {
        acc[stat._id] = stat.count;
        return acc;
      }, {})
    };

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get system statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
const getSystemStats = async (req, res, next) => {
  try {
    const [
      submissionStats,
      contestStats,
      certificateStats,
      topUsers,
      topProblems
    ] = await Promise.all([
      Submission.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            avgRuntime: { $avg: '$runtime' },
            avgMemory: { $avg: '$memory' }
          }
        }
      ]),
      Contest.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]),
      Certificate.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]),
      User.aggregate([
        {
          $project: {
            name: 1,
            totalSubmissions: 1,
            acceptedSubmissions: 1,
            acceptanceRate: {
              $cond: [
                { $eq: ['$totalSubmissions', 0] },
                0,
                { $multiply: [{ $divide: ['$acceptedSubmissions', '$totalSubmissions'] }, 100] }
              ]
            }
          }
        },
        { $sort: { acceptedSubmissions: -1 } },
        { $limit: 10 }
      ]),
      Problem.aggregate([
        {
          $project: {
            title: 1,
            'stats.totalSubmissions': 1,
            'stats.acceptedSubmissions': 1,
            acceptanceRate: {
              $cond: [
                { $eq: ['$stats.totalSubmissions', 0] },
                0,
                { $multiply: [{ $divide: ['$stats.acceptedSubmissions', '$stats.totalSubmissions'] }, 100] }
              ]
            }
          }
        },
        { $sort: { 'stats.totalSubmissions': -1 } },
        { $limit: 10 }
      ])
    ]);

    res.status(200).json({
      success: true,
      data: {
        submissionStats,
        contestStats,
        certificateStats,
        topUsers,
        topProblems
      }
    });
  } catch (error) {
    next(error);
  }
};

// User management functions
const manageUsers = {
  getUsers: async (req, res, next) => {
    try {
      const page = parseInt(req.query.page, 10) || 1;
      const limit = parseInt(req.query.limit, 10) || 10;
      const startIndex = (page - 1) * limit;

      const users = await User.find()
        .select('-password')
        .skip(startIndex)
        .limit(limit)
        .sort({ createdAt: -1 });

      const total = await User.countDocuments();

      res.status(200).json({
        success: true,
        count: users.length,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        },
        data: users
      });
    } catch (error) {
      next(error);
    }
  },

  updateUser: async (req, res, next) => {
    try {
      const user = await User.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
      }).select('-password');

      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }

      res.status(200).json({
        success: true,
        data: user
      });
    } catch (error) {
      next(error);
    }
  },

  deleteUser: async (req, res, next) => {
    try {
      const user = await User.findById(req.params.id);

      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }

      await user.remove();

      res.status(200).json({
        success: true,
        data: {}
      });
    } catch (error) {
      next(error);
    }
  }
};

// Problem management functions
const manageProblems = {
  getProblems: async (req, res, next) => {
    try {
      const page = parseInt(req.query.page, 10) || 1;
      const limit = parseInt(req.query.limit, 10) || 10;
      const startIndex = (page - 1) * limit;

      const problems = await Problem.find()
        .populate('author', 'name')
        .skip(startIndex)
        .limit(limit)
        .sort({ createdAt: -1 });

      const total = await Problem.countDocuments();

      res.status(200).json({
        success: true,
        count: problems.length,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        },
        data: problems
      });
    } catch (error) {
      next(error);
    }
  },

  createProblem: async (req, res, next) => {
    try {
      req.body.author = req.user.id;
      const problem = await Problem.create(req.body);

      res.status(201).json({
        success: true,
        data: problem
      });
    } catch (error) {
      next(error);
    }
  },

  updateProblem: async (req, res, next) => {
    try {
      const problem = await Problem.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
      });

      if (!problem) {
        return res.status(404).json({
          success: false,
          error: 'Problem not found'
        });
      }

      res.status(200).json({
        success: true,
        data: problem
      });
    } catch (error) {
      next(error);
    }
  },

  deleteProblem: async (req, res, next) => {
    try {
      const problem = await Problem.findById(req.params.id);

      if (!problem) {
        return res.status(404).json({
          success: false,
          error: 'Problem not found'
        });
      }

      await problem.remove();

      res.status(200).json({
        success: true,
        data: {}
      });
    } catch (error) {
      next(error);
    }
  }
};

// Contest management functions
const manageContests = {
  getContests: async (req, res, next) => {
    try {
      const page = parseInt(req.query.page, 10) || 1;
      const limit = parseInt(req.query.limit, 10) || 10;
      const startIndex = (page - 1) * limit;

      const contests = await Contest.find()
        .populate('creator', 'name')
        .skip(startIndex)
        .limit(limit)
        .sort({ createdAt: -1 });

      const total = await Contest.countDocuments();

      res.status(200).json({
        success: true,
        count: contests.length,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        },
        data: contests
      });
    } catch (error) {
      next(error);
    }
  },

  createContest: async (req, res, next) => {
    try {
      req.body.creator = req.user.id;
      const contest = await Contest.create(req.body);

      res.status(201).json({
        success: true,
        data: contest
      });
    } catch (error) {
      next(error);
    }
  },

  updateContest: async (req, res, next) => {
    try {
      const contest = await Contest.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
      });

      if (!contest) {
        return res.status(404).json({
          success: false,
          error: 'Contest not found'
        });
      }

      res.status(200).json({
        success: true,
        data: contest
      });
    } catch (error) {
      next(error);
    }
  },

  deleteContest: async (req, res, next) => {
    try {
      const contest = await Contest.findById(req.params.id);

      if (!contest) {
        return res.status(404).json({
          success: false,
          error: 'Contest not found'
        });
      }

      await contest.remove();

      res.status(200).json({
        success: true,
        data: {}
      });
    } catch (error) {
      next(error);
    }
  }
};

// Certificate management functions
const manageCertificates = {
  getCertificates: async (req, res, next) => {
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
  },

  generateCertificate: async (req, res, next) => {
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
  },

  updateCertificate: async (req, res, next) => {
    try {
      const certificate = await Certificate.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
      });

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
  },

  deleteCertificate: async (req, res, next) => {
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
  }
};

// @desc    Upload signature
// @route   POST /api/admin/upload/signature
// @access  Private/Admin
const uploadSignature = async (req, res, next) => {
  try {
    upload.single('signature')(req, res, async (err) => {
      if (err) {
        return res.status(400).json({
          success: false,
          error: err.message
        });
      }

      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: 'No file uploaded'
        });
      }

      const fileUrl = `/uploads/signatures/${req.file.filename}`;

      res.status(200).json({
        success: true,
        data: {
          filename: req.file.filename,
          url: fileUrl,
          size: req.file.size
        }
      });
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get system logs
// @route   GET /api/admin/logs
// @access  Private/Admin
const getSystemLogs = async (req, res, next) => {
  try {
    // This would typically read from log files or a logging service
    // For now, return a placeholder response
    res.status(200).json({
      success: true,
      data: {
        message: 'System logs endpoint - implement with actual logging service'
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Backup database
// @route   POST /api/admin/backup
// @access  Private/Admin
const backupDatabase = async (req, res, next) => {
  try {
    // This would typically trigger a database backup
    // For now, return a placeholder response
    res.status(200).json({
      success: true,
      message: 'Database backup initiated'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getSystemStats,
  manageUsers,
  manageProblems,
  manageContests,
  manageCertificates,
  uploadSignature,
  getSystemLogs,
  backupDatabase
};
