const Problem = require('../models/Problem');

// @desc    Get all problems
// @route   GET /api/problems
// @access  Public
const getProblems = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;

    // Build query
    const query = { isActive: true };

    // Add filters
    if (req.query.difficulty) {
      query.difficulty = req.query.difficulty;
    }
    if (req.query.category) {
      query.category = req.query.category;
    }
    if (req.query.tags) {
      query.tags = { $in: req.query.tags.split(',') };
    }

    const problems = await Problem.find(query)
      .populate('author', 'name')
      .skip(startIndex)
      .limit(limit)
      .sort({ moduleOrder: 1, createdAt: -1 });

    const total = await Problem.countDocuments(query);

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
};

// @desc    Get single problem
// @route   GET /api/problems/:id
// @access  Public
const getProblem = async (req, res, next) => {
  try {
    const problem = await Problem.findOne({ 
      $or: [
        { _id: req.params.id },
        { slug: req.params.id }
      ],
      isActive: true 
    }).populate('author', 'name');

    if (!problem) {
      return res.status(404).json({
        success: false,
        error: 'Problem not found'
      });
    }

    // Don't send hidden test cases to users
    const problemData = problem.toObject();
    delete problemData.hiddenTestCases;
    delete problemData.solution;

    res.status(200).json({
      success: true,
      data: problemData
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new problem
// @route   POST /api/problems
// @access  Private/Admin/Faculty
const createProblem = async (req, res, next) => {
  try {
    // Add author to request body
    req.body.author = req.user.id;

    // Generate slug from title
    req.body.slug = req.body.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const problem = await Problem.create(req.body);

    res.status(201).json({
      success: true,
      data: problem
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update problem
// @route   PUT /api/problems/:id
// @access  Private/Admin/Faculty
const updateProblem = async (req, res, next) => {
  try {
    let problem = await Problem.findById(req.params.id);

    if (!problem) {
      return res.status(404).json({
        success: false,
        error: 'Problem not found'
      });
    }

    // Check ownership
    if (problem.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to update this problem'
      });
    }

    problem = await Problem.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: problem
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete problem
// @route   DELETE /api/problems/:id
// @access  Private/Admin/Faculty
const deleteProblem = async (req, res, next) => {
  try {
    const problem = await Problem.findById(req.params.id);

    if (!problem) {
      return res.status(404).json({
        success: false,
        error: 'Problem not found'
      });
    }

    // Check ownership
    if (problem.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to delete this problem'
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
};

// @desc    Search problems
// @route   GET /api/problems/search
// @access  Public
const searchProblems = async (req, res, next) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({
        success: false,
        error: 'Search query is required'
      });
    }

    const problems = await Problem.search(q);

    res.status(200).json({
      success: true,
      count: problems.length,
      data: problems
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get problems by difficulty
// @route   GET /api/problems/difficulty/:difficulty
// @access  Public
const getProblemsByDifficulty = async (req, res, next) => {
  try {
    const { difficulty } = req.params;
    const problems = await Problem.getByDifficulty(difficulty);

    res.status(200).json({
      success: true,
      count: problems.length,
      data: problems
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get problems by category
// @route   GET /api/problems/category/:category
// @access  Public
const getProblemsByCategory = async (req, res, next) => {
  try {
    const { category } = req.params;
    const problems = await Problem.getByCategory(category);

    res.status(200).json({
      success: true,
      count: problems.length,
      data: problems
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get problem statistics
// @route   GET /api/problems/:id/stats
// @access  Public
const getProblemStats = async (req, res, next) => {
  try {
    const problem = await Problem.findById(req.params.id);

    if (!problem) {
      return res.status(404).json({
        success: false,
        error: 'Problem not found'
      });
    }

    res.status(200).json({
      success: true,
      data: problem.stats
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get problem submissions
// @route   GET /api/problems/:id/submissions
// @access  Public
const getProblemSubmissions = async (req, res, next) => {
  try {
    const Submission = require('../models/Submission');
    
    const submissions = await Submission.find({ problem: req.params.id })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      count: submissions.length,
      data: submissions
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};
