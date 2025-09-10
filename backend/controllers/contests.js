const Contest = require('../models/Contest');

// @desc    Get all contests
// @route   GET /api/contests
// @access  Public
const getContests = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;

    const contests = await Contest.find({ isActive: true, isPublic: true })
      .populate('creator', 'name')
      .skip(startIndex)
      .limit(limit)
      .sort({ startTime: -1 });

    const total = await Contest.countDocuments({ isActive: true, isPublic: true });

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
};

// @desc    Get single contest
// @route   GET /api/contests/:id
// @access  Public
const getContest = async (req, res, next) => {
  try {
    const contest = await Contest.findOne({ 
      $or: [
        { _id: req.params.id },
        { slug: req.params.id }
      ],
      isActive: true 
    }).populate('creator', 'name');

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
};

// @desc    Create new contest
// @route   POST /api/contests
// @access  Private/Admin/Faculty
const createContest = async (req, res, next) => {
  try {
    // Add creator to request body
    req.body.creator = req.user.id;

    // Generate slug from title
    req.body.slug = req.body.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const contest = await Contest.create(req.body);

    res.status(201).json({
      success: true,
      data: contest
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update contest
// @route   PUT /api/contests/:id
// @access  Private/Admin/Faculty
const updateContest = async (req, res, next) => {
  try {
    let contest = await Contest.findById(req.params.id);

    if (!contest) {
      return res.status(404).json({
        success: false,
        error: 'Contest not found'
      });
    }

    // Check ownership
    if (contest.creator.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to update this contest'
      });
    }

    contest = await Contest.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: contest
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete contest
// @route   DELETE /api/contests/:id
// @access  Private/Admin/Faculty
const deleteContest = async (req, res, next) => {
  try {
    const contest = await Contest.findById(req.params.id);

    if (!contest) {
      return res.status(404).json({
        success: false,
        error: 'Contest not found'
      });
    }

    // Check ownership
    if (contest.creator.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to delete this contest'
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
};

// @desc    Register for contest
// @route   POST /api/contests/:id/register
// @access  Private
const registerForContest = async (req, res, next) => {
  try {
    const contest = await Contest.findById(req.params.id);

    if (!contest) {
      return res.status(404).json({
        success: false,
        error: 'Contest not found'
      });
    }

    if (!contest.settings.allowRegistration) {
      return res.status(400).json({
        success: false,
        error: 'Registration is not allowed for this contest'
      });
    }

    await contest.registerUser(req.user.id);

    res.status(200).json({
      success: true,
      message: 'Successfully registered for contest'
    });
  } catch (error) {
    if (error.message.includes('already registered')) {
      return res.status(400).json({
        success: false,
        error: error.message
      });
    }
    if (error.message.includes('full')) {
      return res.status(400).json({
        success: false,
        error: error.message
      });
    }
    next(error);
  }
};

// @desc    Get contest leaderboard
// @route   GET /api/contests/:id/leaderboard
// @access  Public
const getContestLeaderboard = async (req, res, next) => {
  try {
    const contest = await Contest.findById(req.params.id);

    if (!contest) {
      return res.status(404).json({
        success: false,
        error: 'Contest not found'
      });
    }

    if (!contest.settings.showLeaderboard) {
      return res.status(403).json({
        success: false,
        error: 'Leaderboard is not available for this contest'
      });
    }

    const leaderboard = contest.getLeaderboard();

    res.status(200).json({
      success: true,
      data: leaderboard
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get contest problems
// @route   GET /api/contests/:id/problems
// @access  Public
const getContestProblems = async (req, res, next) => {
  try {
    const contest = await Contest.findById(req.params.id)
      .populate('problems.problem', 'title difficulty description');

    if (!contest) {
      return res.status(404).json({
        success: false,
        error: 'Contest not found'
      });
    }

    res.status(200).json({
      success: true,
      data: contest.problems
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get contest participants
// @route   GET /api/contests/:id/participants
// @access  Private
const getContestParticipants = async (req, res, next) => {
  try {
    const contest = await Contest.findById(req.params.id)
      .populate('participants.user', 'name email avatar');

    if (!contest) {
      return res.status(404).json({
        success: false,
        error: 'Contest not found'
      });
    }

    res.status(200).json({
      success: true,
      data: contest.participants
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get upcoming contests
// @route   GET /api/contests/upcoming
// @access  Public
const getUpcomingContests = async (req, res, next) => {
  try {
    const contests = await Contest.getUpcoming(10);

    res.status(200).json({
      success: true,
      count: contests.length,
      data: contests
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get ongoing contests
// @route   GET /api/contests/ongoing
// @access  Public
const getOngoingContests = async (req, res, next) => {
  try {
    const contests = await Contest.getOngoing();

    res.status(200).json({
      success: true,
      count: contests.length,
      data: contests
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get past contests
// @route   GET /api/contests/past
// @access  Public
const getPastContests = async (req, res, next) => {
  try {
    const contests = await Contest.getPast(10);

    res.status(200).json({
      success: true,
      count: contests.length,
      data: contests
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Search contests
// @route   GET /api/contests/search
// @access  Public
const searchContests = async (req, res, next) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({
        success: false,
        error: 'Search query is required'
      });
    }

    const contests = await Contest.search(q);

    res.status(200).json({
      success: true,
      count: contests.length,
      data: contests
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};
