const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a name'],
    trim: true,
    maxlength: [50, 'Name cannot be more than 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true,
    lowercase: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Please provide a valid email'
    ]
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false
  },
  role: {
    type: String,
    enum: ['student', 'faculty', 'admin'],
    default: 'student'
  },
  avatar: {
    type: String,
    default: ''
  },
  googleId: {
    type: String,
    sparse: true
  },
  githubId: {
    type: String,
    sparse: true
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  // Progress tracking
  solvedProblems: [{
    problemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Problem'
    },
    submissionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Submission'
    },
    solvedAt: {
      type: Date,
      default: Date.now
    },
    language: String,
    runtime: Number,
    memory: Number
  }],
  // Statistics
  totalSubmissions: {
    type: Number,
    default: 0
  },
  acceptedSubmissions: {
    type: Number,
    default: 0
  },
  // Module progress
  moduleProgress: {
    dsa: {
      completed: { type: Number, default: 0 },
      total: { type: Number, default: 0 }
    },
    java: {
      completed: { type: Number, default: 0 },
      total: { type: Number, default: 0 }
    },
    python: {
      completed: { type: Number, default: 0 },
      total: { type: Number, default: 0 }
    },
    javascript: {
      completed: { type: Number, default: 0 },
      total: { type: Number, default: 0 }
    }
  },
  // Contest participation
  contestHistory: [{
    contestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contest'
    },
    score: Number,
    rank: Number,
    participatedAt: {
      type: Date,
      default: Date.now
    }
  }],
  // Certificates earned
  certificates: [{
    certificateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Certificate'
    },
    module: String,
    earnedAt: {
      type: Date,
      default: Date.now
    }
  }],
  resetPasswordToken: String,
  resetPasswordExpire: Date,
  emailVerificationToken: String,
  emailVerificationExpire: Date
}, {
  timestamps: true
});

// Index for better query performance
userSchema.index({ email: 1 });
userSchema.index({ googleId: 1 });
userSchema.index({ githubId: 1 });

// Encrypt password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Sign JWT and return
userSchema.methods.getSignedJwtToken = function() {
  return jwt.sign(
    { id: this._id, role: this.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE }
  );
};

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Calculate acceptance rate
userSchema.methods.getAcceptanceRate = function() {
  if (this.totalSubmissions === 0) return 0;
  return Math.round((this.acceptedSubmissions / this.totalSubmissions) * 100);
};

// Get solved problems count by difficulty
userSchema.methods.getSolvedByDifficulty = function() {
  const solved = {
    easy: 0,
    medium: 0,
    hard: 0
  };
  
  this.solvedProblems.forEach(problem => {
    if (problem.difficulty) {
      solved[problem.difficulty]++;
    }
  });
  
  return solved;
};

// Check if user has solved a specific problem
userSchema.methods.hasSolvedProblem = function(problemId) {
  return this.solvedProblems.some(sp => sp.problemId.toString() === problemId.toString());
};

// Add solved problem
userSchema.methods.addSolvedProblem = function(problemId, submissionId, language, runtime, memory, difficulty) {
  if (!this.hasSolvedProblem(problemId)) {
    this.solvedProblems.push({
      problemId,
      submissionId,
      language,
      runtime,
      memory,
      difficulty
    });
    this.acceptedSubmissions++;
  }
  this.totalSubmissions++;
};

module.exports = mongoose.model('User', userSchema);
