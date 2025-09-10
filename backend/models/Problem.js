const mongoose = require('mongoose');

const testCaseSchema = new mongoose.Schema({
  input: {
    type: String,
    required: true
  },
  output: {
    type: String,
    required: true
  },
  isHidden: {
    type: Boolean,
    default: false
  },
  description: String
});

const problemSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a problem title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  description: {
    type: String,
    required: [true, 'Please provide a problem description']
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    required: [true, 'Please specify difficulty level']
  },
  category: {
    type: String,
    enum: ['dsa', 'java', 'python', 'javascript', 'general'],
    required: [true, 'Please specify problem category']
  },
  tags: [{
    type: String,
    trim: true
  }],
  // Problem constraints
  constraints: {
    timeLimit: {
      type: Number,
      default: 1000, // milliseconds
      min: [100, 'Time limit must be at least 100ms']
    },
    memoryLimit: {
      type: Number,
      default: 128, // MB
      min: [16, 'Memory limit must be at least 16MB']
    },
    maxInputSize: {
      type: Number,
      default: 1000000 // characters
    }
  },
  // Test cases
  testCases: [testCaseSchema],
  // Sample test cases (visible to users)
  sampleTestCases: [testCaseSchema],
  // Hidden test cases (for evaluation)
  hiddenTestCases: [testCaseSchema],
  // Problem statistics
  stats: {
    totalSubmissions: {
      type: Number,
      default: 0
    },
    acceptedSubmissions: {
      type: Number,
      default: 0
    },
    acceptanceRate: {
      type: Number,
      default: 0
    },
    averageRuntime: {
      type: Number,
      default: 0
    },
    averageMemory: {
      type: Number,
      default: 0
    }
  },
  // Problem metadata
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isPremium: {
    type: Boolean,
    default: false
  },
  // Discussion and hints
  hints: [{
    type: String,
    trim: true
  }],
  solution: {
    type: String,
    select: false // Hidden by default, only shown to admins or after solving
  },
  // Related problems
  relatedProblems: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Problem'
  }],
  // Problem order in module
  moduleOrder: {
    type: Number,
    default: 0
  },
  // Learning objectives
  learningObjectives: [{
    type: String,
    trim: true
  }],
  // Problem type
  problemType: {
    type: String,
    enum: ['coding', 'multiple-choice', 'fill-in-blank', 'debugging'],
    default: 'coding'
  },
  // Multiple choice options (if applicable)
  multipleChoiceOptions: [{
    option: String,
    isCorrect: Boolean
  }],
  // Code template for different languages
  codeTemplates: {
    c: String,
    cpp: String,
    java: String,
    python: String,
    javascript: String
  }
}, {
  timestamps: true
});

// Index for better query performance
problemSchema.index({ slug: 1 });
problemSchema.index({ difficulty: 1 });
problemSchema.index({ category: 1 });
problemSchema.index({ tags: 1 });
problemSchema.index({ isActive: 1 });

// Virtual for acceptance rate
problemSchema.virtual('acceptanceRatePercentage').get(function() {
  if (this.stats.totalSubmissions === 0) return 0;
  return Math.round((this.stats.acceptedSubmissions / this.stats.totalSubmissions) * 100);
});

// Update acceptance rate when stats change
problemSchema.pre('save', function(next) {
  if (this.stats.totalSubmissions > 0) {
    this.stats.acceptanceRate = (this.stats.acceptedSubmissions / this.stats.totalSubmissions) * 100;
  }
  next();
});

// Method to update problem statistics
problemSchema.methods.updateStats = function(submissionResult) {
  this.stats.totalSubmissions++;
  
  if (submissionResult.status === 'Accepted') {
    this.stats.acceptedSubmissions++;
  }
  
  // Update average runtime and memory
  if (submissionResult.runtime) {
    const totalRuntime = this.stats.averageRuntime * (this.stats.totalSubmissions - 1) + submissionResult.runtime;
    this.stats.averageRuntime = totalRuntime / this.stats.totalSubmissions;
  }
  
  if (submissionResult.memory) {
    const totalMemory = this.stats.averageMemory * (this.stats.totalSubmissions - 1) + submissionResult.memory;
    this.stats.averageMemory = totalMemory / this.stats.totalSubmissions;
  }
  
  return this.save();
};

// Method to get all test cases (sample + hidden)
problemSchema.methods.getAllTestCases = function() {
  return [...this.sampleTestCases, ...this.hiddenTestCases];
};

// Method to get only sample test cases
problemSchema.methods.getSampleTestCases = function() {
  return this.sampleTestCases;
};

// Method to get code template for specific language
problemSchema.methods.getCodeTemplate = function(language) {
  return this.codeTemplates[language] || '';
};

// Static method to get problems by difficulty
problemSchema.statics.getByDifficulty = function(difficulty) {
  return this.find({ difficulty, isActive: true }).sort('moduleOrder');
};

// Static method to get problems by category
problemSchema.statics.getByCategory = function(category) {
  return this.find({ category, isActive: true }).sort('moduleOrder');
};

// Static method to search problems
problemSchema.statics.search = function(query) {
  return this.find({
    $and: [
      { isActive: true },
      {
        $or: [
          { title: { $regex: query, $options: 'i' } },
          { description: { $regex: query, $options: 'i' } },
          { tags: { $in: [new RegExp(query, 'i')] } }
        ]
      }
    ]
  }).sort('moduleOrder');
};

module.exports = mongoose.model('Problem', problemSchema);
