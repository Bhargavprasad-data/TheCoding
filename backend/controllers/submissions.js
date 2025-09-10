const Submission = require('../models/Submission');
const Problem = require('../models/Problem');
const User = require('../models/User');
const axios = require('axios');

// Helper function to execute code using Judge0 API
const executeCode = async (code, language, input) => {
  try {
    // Language ID mapping for Judge0
    // Baseline Judge0 language IDs (CE version). You can override or extend via env LANGUAGE_IDS_JSON
    const defaultLanguageIds = {
      c: 50,              // C (GCC)
      cpp: 54,            // C++ (GCC)
      java: 62,           // Java (OpenJDK)
      python: 71,         // Python 3
      javascript: 63,     // Node.js
      typescript: 74,     // TypeScript
      go: 60,             // Go
      rust: 73,           // Rust
      csharp: 51,         // C# (Mono)
      php: 68,            // PHP
      ruby: 72,           // Ruby
      swift: 83,          // Swift
      kotlin: 78,         // Kotlin
      pascal: 67,         // Pascal (FPC)
      cobol: 77,          // COBOL
      ocaml: 88,          // OCaml
      vbnet: 84,          // VB.NET
      perl: 85,           // Perl
      prolog: 69,         // Prolog
      html: 93            // HTML, CSS, JS (single file)
    };

    let languageIds = defaultLanguageIds;
    if (process.env.LANGUAGE_IDS_JSON) {
      try {
        const overrides = JSON.parse(process.env.LANGUAGE_IDS_JSON);
        languageIds = { ...defaultLanguageIds, ...overrides };
      } catch (e) {
        console.warn('Invalid LANGUAGE_IDS_JSON env. Using defaults.');
      }
    }

    const languageId = languageIds[language];
    if (!languageId) {
      throw new Error('Unsupported language');
    }

    // Create submission
    const createResponse = await axios.post(
      `${process.env.JUDGE0_API_URL}/submissions`,
      {
        source_code: code,
        language_id: languageId,
        stdin: input || '',
        expected_output: '',
        cpu_time_limit: 5,
        memory_limit: 128000
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'X-RapidAPI-Key': process.env.JUDGE0_API_KEY,
          'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com'
        }
      }
    );

    const token = createResponse.data.token;

    // Poll for results
    let result;
    let attempts = 0;
    const maxAttempts = 30;

    while (attempts < maxAttempts) {
      const getResponse = await axios.get(
        `${process.env.JUDGE0_API_URL}/submissions/${token}`,
        {
          headers: {
            'X-RapidAPI-Key': process.env.JUDGE0_API_KEY,
            'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com'
          }
        }
      );

      result = getResponse.data;

      if (result.status.id > 2) { // Status > 2 means processing is complete
        break;
      }

      await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second
      attempts++;
    }

    return {
      status: mapJudge0Status(result.status.id),
      output: result.stdout || '',
      error: result.stderr || result.compile_output || '',
      runtime: result.time || 0,
      memory: result.memory || 0
    };
  } catch (error) {
    console.error('Judge0 API Error:', error);
    return {
      status: 'Internal Error',
      output: '',
      error: 'Code execution service unavailable',
      runtime: 0,
      memory: 0
    };
  }
};

// Map Judge0 status codes to our status
const mapJudge0Status = (statusId) => {
  const statusMap = {
    3: 'Accepted',
    4: 'Wrong Answer',
    5: 'Time Limit Exceeded',
    6: 'Compilation Error',
    7: 'Runtime Error',
    8: 'Memory Limit Exceeded'
  };
  return statusMap[statusId] || 'Internal Error';
};

// @desc    Submit code
// @route   POST /api/submissions/submit
// @access  Private
const submitCode = async (req, res, next) => {
  try {
    const { problemId, code, language, contestId } = req.body;

    // Validate required fields
    if (!problemId || !code || !language) {
      return res.status(400).json({
        success: false,
        error: 'Problem ID, code, and language are required'
      });
    }

    // Check if problem exists
    const problem = await Problem.findById(problemId);
    if (!problem) {
      return res.status(404).json({
        success: false,
        error: 'Problem not found'
      });
    }

    // Create submission
    const submission = new Submission({
      user: req.user.id,
      problem: problemId,
      code,
      language,
      contest: contestId,
      isContestSubmission: !!contestId
    });

    if (contestId) {
      const Contest = require('../models/Contest');
      const contest = await Contest.findById(contestId);
      if (contest && contest.isOngoing()) {
        submission.contestStartTime = contest.startTime;
      }
    }

    // Execute code against all test cases
    const testCases = problem.getAllTestCases();
    const testCaseResults = [];

    for (let i = 0; i < testCases.length; i++) {
      const testCase = testCases[i];
      const result = await executeCode(code, language, testCase.input);

      const testResult = {
        testCaseIndex: i,
        status: result.output.trim() === testCase.output.trim() ? 'Passed' : 'Failed',
        input: testCase.input,
        expectedOutput: testCase.output,
        actualOutput: result.output,
        runtime: result.runtime,
        memory: result.memory,
        errorMessage: result.error
      };

      // If there's a compilation or runtime error, mark as failed
      if (result.status !== 'Accepted') {
        testResult.status = 'Error';
        testResult.errorMessage = result.error;
      }

      testCaseResults.push(testResult);
    }

    // Determine overall status
    const passedTests = testCaseResults.filter(tc => tc.status === 'Passed').length;
    const totalTests = testCaseResults.length;
    
    if (passedTests === totalTests) {
      submission.status = 'Accepted';
    } else if (testCaseResults.some(tc => tc.status === 'Error')) {
      submission.status = 'Runtime Error';
    } else {
      submission.status = 'Wrong Answer';
    }

    submission.testCaseResults = testCaseResults;
    submission.runtime = Math.max(...testCaseResults.map(tc => tc.runtime));
    submission.memory = Math.max(...testCaseResults.map(tc => tc.memory));

    await submission.save();

    // Update problem stats
    await problem.updateStats({
      status: submission.status,
      runtime: submission.runtime,
      memory: submission.memory
    });

    // Update user stats
    const user = await User.findById(req.user.id);
    user.addSolvedProblem(
      problemId,
      submission._id,
      language,
      submission.runtime,
      submission.memory,
      problem.difficulty
    );
    await user.save();

    // Update contest score if applicable
    if (contestId && submission.status === 'Accepted') {
      const Contest = require('../models/Contest');
      const contest = await Contest.findById(contestId);
      if (contest) {
        const contestProblem = contest.problems.find(cp => 
          cp.problem.toString() === problemId
        );
        if (contestProblem) {
          await contest.updateParticipantScore(
            req.user.id,
            problemId,
            submission._id,
            contestProblem.points
          );
        }
      }
    }

    res.status(201).json({
      success: true,
      data: submission
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Run code (without saving)
// @route   POST /api/submissions/run
// @access  Private
const runCode = async (req, res, next) => {
  try {
    const { code, language, input } = req.body;

    if (!code || !language) {
      return res.status(400).json({
        success: false,
        error: 'Code and language are required'
      });
    }

    const result = await executeCode(code, language, input);

    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all submissions (admin only)
// @route   GET /api/submissions
// @access  Private/Admin
const getSubmissions = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;

    const submissions = await Submission.find()
      .populate('user', 'name email')
      .populate('problem', 'title difficulty')
      .skip(startIndex)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Submission.countDocuments();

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

// @desc    Get single submission
// @route   GET /api/submissions/:id
// @access  Private
const getSubmission = async (req, res, next) => {
  try {
    const submission = await Submission.findById(req.params.id)
      .populate('user', 'name email')
      .populate('problem', 'title difficulty description');

    if (!submission) {
      return res.status(404).json({
        success: false,
        error: 'Submission not found'
      });
    }

    // Check if user can view this submission
    if (submission.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to view this submission'
      });
    }

    res.status(200).json({
      success: true,
      data: submission
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user submissions
// @route   GET /api/submissions/user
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

// @desc    Get recent submissions
// @route   GET /api/submissions/recent
// @access  Private
const getRecentSubmissions = async (req, res, next) => {
  try {
    const submissions = await Submission.getRecentSubmissions(10);

    res.status(200).json({
      success: true,
      count: submissions.length,
      data: submissions
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get submission statistics
// @route   GET /api/submissions/stats
// @access  Private
const getSubmissionStats = async (req, res, next) => {
  try {
    const stats = await Submission.getUserStats(req.user.id);

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitCode,
  runCode,
  getSubmissions,
  getSubmission,
  getUserSubmissions,
  getRecentSubmissions,
  getSubmissionStats
};
