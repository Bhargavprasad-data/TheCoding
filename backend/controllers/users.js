const User = require('../models/User');
const Submission = require('../models/Submission');
const Certificate = require('../models/Certificate');

// @desc    Get all users (admin only)
// @route   GET /api/users
// @access  Private/Admin
const getUsers = async (req, res, next) => {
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
};

// @desc    Get single user (admin only)
// @route   GET /api/users/:id
// @access  Private/Admin
const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('solvedProblems.problemId', 'title difficulty category')
      .populate('certificates.certificateId', 'moduleName issueDate status');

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
};

// @desc    Update user (admin only)
// @route   PUT /api/users/:id
// @access  Private/Admin
const updateUser = async (req, res, next) => {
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
};

// @desc    Delete user (admin only)
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = async (req, res, next) => {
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
};

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)
      .populate('solvedProblems.problemId', 'title difficulty category')
      .populate('certificates.certificateId', 'moduleName issueDate status');

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user statistics
// @route   GET /api/users/stats
// @access  Private
const getUserStats = async (req, res, next) => {
  try {
    const user = await User.findById(req.user?.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    let submissions = [];
    try {
      submissions = await Submission.getUserStats(req.user.id);
    } catch (e) {
      submissions = [];
    }

    const stats = {
      totalSubmissions: user.totalSubmissions || 0,
      acceptedSubmissions: user.acceptedSubmissions || 0,
      acceptanceRate: user.getAcceptanceRate ? user.getAcceptanceRate() : 0,
      solvedByDifficulty: user.getSolvedByDifficulty ? user.getSolvedByDifficulty() : { easy: 0, medium: 0, hard: 0 },
      moduleProgress: user.moduleProgress || {},
      submissionStats: Array.isArray(submissions) ? submissions.reduce((acc, stat) => {
        acc[stat._id] = stat.count;
        return acc;
      }, {}) : {}
    };

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to compute user stats' });
  }
};

// @desc    Get user submissions
// @route   GET /api/users/submissions
// @access  Private
const getUserSubmissions = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;

    const submissions = await Submission.find({ user: req.user.id })
      .populate('problem', 'title difficulty')
      .skip(startIndex)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Submission.countDocuments({ user: req.user.id });

    res.status(200).json({
      success: true,
      count: submissions.length,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      data: submissions
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user certificates
// @route   GET /api/users/certificates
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

module.exports = {
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  getUserProfile,
  getUserStats,
  getUserSubmissions,
  getUserCertificates
};
