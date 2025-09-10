const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  problem: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Problem',
    required: true
  },
  contest: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Contest'
  },
  // Code submission details
  code: {
    type: String,
    required: true
  },
  language: {
    type: String,
    enum: ['c', 'cpp', 'java', 'python', 'javascript'],
    required: true
  },
  // Execution results
  status: {
    type: String,
    enum: ['Pending', 'Running', 'Accepted', 'Wrong Answer', 'Time Limit Exceeded', 'Memory Limit Exceeded', 'Compilation Error', 'Runtime Error', 'Internal Error'],
    default: 'Pending'
  },
  // Performance metrics
  runtime: {
    type: Number, // milliseconds
    default: 0
  },
  memory: {
    type: Number, // KB
    default: 0
  },
  // Test case results
  testCaseResults: [{
    testCaseIndex: Number,
    status: {
      type: String,
      enum: ['Passed', 'Failed', 'Error'],
      default: 'Failed'
    },
    input: String,
    expectedOutput: String,
    actualOutput: String,
    runtime: Number,
    memory: Number,
    errorMessage: String
  }],
  // Execution details
  executionTime: {
    type: Date,
    default: Date.now
  },
  // Error details
  errorMessage: {
    type: String,
    default: ''
  },
  compilationError: {
    type: String,
    default: ''
  },
  // Judge0 submission ID (if using external judge)
  judgeSubmissionId: {
    type: String
  },
  // Submission metadata
  isContestSubmission: {
    type: Boolean,
    default: false
  },
  contestStartTime: {
    type: Date
  },
  // Code analysis
  codeAnalysis: {
    timeComplexity: String,
    spaceComplexity: String,
    linesOfCode: Number,
    cyclomaticComplexity: Number
  },
  // Feedback and comments
  feedback: {
    type: String,
    default: ''
  },
  // Submission visibility
  isPublic: {
    type: Boolean,
    default: true
  },
  // Tags for organization
  tags: [{
    type: String,
    trim: true
  }]
}, {
  timestamps: true
});

// Index for better query performance
submissionSchema.index({ user: 1, problem: 1 });
submissionSchema.index({ status: 1 });
submissionSchema.index({ language: 1 });
submissionSchema.index({ createdAt: -1 });
submissionSchema.index({ contest: 1 });

// Virtual for execution time in seconds
submissionSchema.virtual('runtimeSeconds').get(function() {
  return (this.runtime / 1000).toFixed(3);
});

// Virtual for memory in MB
submissionSchema.virtual('memoryMB').get(function() {
  return (this.memory / 1024).toFixed(2);
});

// Method to check if submission is successful
submissionSchema.methods.isSuccessful = function() {
  return this.status === 'Accepted';
};

// Method to get execution time relative to contest start
submissionSchema.methods.getContestExecutionTime = function() {
  if (!this.contestStartTime || !this.isContestSubmission) {
    return null;
  }
  return this.executionTime.getTime() - this.contestStartTime.getTime();
};

// Method to get formatted execution time
submissionSchema.methods.getFormattedExecutionTime = function() {
  if (!this.contestStartTime || !this.isContestSubmission) {
    return null;
  }
  
  const timeDiff = this.getContestExecutionTime();
  const hours = Math.floor(timeDiff / (1000 * 60 * 60));
  const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((timeDiff % (1000 * 60)) / 1000);
  
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};

// Method to get test case success rate
submissionSchema.methods.getTestSuccessRate = function() {
  if (this.testCaseResults.length === 0) return 0;
  const passedTests = this.testCaseResults.filter(tc => tc.status === 'Passed').length;
  return Math.round((passedTests / this.testCaseResults.length) * 100);
};

// Method to get first failed test case
submissionSchema.methods.getFirstFailedTestCase = function() {
  return this.testCaseResults.find(tc => tc.status === 'Failed');
};

// Static method to get user's best submission for a problem
submissionSchema.statics.getBestSubmission = function(userId, problemId) {
  return this.findOne({
    user: userId,
    problem: problemId,
    status: 'Accepted'
  }).sort({ runtime: 1, memory: 1, createdAt: 1 });
};

// Static method to get submission statistics
submissionSchema.statics.getUserStats = function(userId) {
  return this.aggregate([
    { $match: { user: mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        avgRuntime: { $avg: '$runtime' },
        avgMemory: { $avg: '$memory' }
      }
    }
  ]);
};

// Static method to get recent submissions
submissionSchema.statics.getRecentSubmissions = function(limit = 10) {
  return this.find({ isPublic: true })
    .populate('user', 'name avatar')
    .populate('problem', 'title difficulty')
    .sort({ createdAt: -1 })
    .limit(limit);
};

// Static method to get contest submissions
submissionSchema.statics.getContestSubmissions = function(contestId) {
  return this.find({ contest: contestId })
    .populate('user', 'name avatar')
    .populate('problem', 'title difficulty')
    .sort({ executionTime: 1 });
};

// Pre-save middleware to update problem stats
submissionSchema.pre('save', async function(next) {
  if (this.isNew || this.isModified('status')) {
    try {
      const Problem = mongoose.model('Problem');
      const problem = await Problem.findById(this.problem);
      
      if (problem) {
        await problem.updateStats({
          status: this.status,
          runtime: this.runtime,
          memory: this.memory
        });
      }
    } catch (error) {
      console.error('Error updating problem stats:', error);
    }
  }
  next();
});

module.exports = mongoose.model('Submission', submissionSchema);
