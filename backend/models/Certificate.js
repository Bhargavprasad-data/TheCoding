const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  module: {
    type: String,
    enum: ['dsa', 'java', 'python', 'javascript', 'general'],
    required: true
  },
  moduleName: {
    type: String,
    required: true
  },
  // Certificate details
  certificateNumber: {
    type: String,
    required: true,
    unique: true
  },
  issueDate: {
    type: Date,
    default: Date.now
  },
  expiryDate: {
    type: Date
  },
  // Completion criteria
  completedProblems: [{
    problemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Problem'
    },
    title: String,
    difficulty: String,
    completedAt: Date
  }],
  totalProblems: {
    type: Number,
    required: true
  },
  completionPercentage: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  // Performance metrics
  averageScore: {
    type: Number,
    default: 0
  },
  bestSubmission: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Submission'
  },
  // Digital signatures
  signatures: {
    hod: {
      name: String,
      signature: String, // URL to signature image
      signedAt: Date
    },
    principal: {
      name: String,
      signature: String, // URL to signature image
      signedAt: Date
    },
    instructor: {
      name: String,
      signature: String, // URL to signature image
      signedAt: Date
    }
  },
  // Certificate template
  template: {
    type: String,
    enum: ['standard', 'premium', 'custom'],
    default: 'standard'
  },
  // Certificate status
  status: {
    type: String,
    enum: ['pending', 'issued', 'expired', 'revoked'],
    default: 'pending'
  },
  // Certificate metadata
  issuedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  // Certificate file
  certificateFile: {
    type: String, // URL to PDF file
    default: ''
  },
  // Verification
  verificationCode: {
    type: String,
    required: true,
    unique: true
  },
  // Certificate content
  content: {
    title: {
      type: String,
      default: 'Certificate of Completion'
    },
    subtitle: String,
    description: String,
    achievements: [String],
    skills: [String]
  },
  // Certificate design
  design: {
    backgroundColor: {
      type: String,
      default: '#ffffff'
    },
    textColor: {
      type: String,
      default: '#000000'
    },
    accentColor: {
      type: String,
      default: '#3b82f6'
    },
    logo: String,
    watermark: String
  },
  // Additional information
  notes: String,
  tags: [{
    type: String,
    trim: true
  }]
}, {
  timestamps: true
});

// Index for better query performance
certificateSchema.index({ user: 1, module: 1 });
certificateSchema.index({ certificateNumber: 1 });
certificateSchema.index({ verificationCode: 1 });
certificateSchema.index({ status: 1 });
certificateSchema.index({ issueDate: -1 });

// Generate certificate number
certificateSchema.pre('save', function(next) {
  if (this.isNew && !this.certificateNumber) {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    this.certificateNumber = `CERT-${year}-${random}`;
  }
  
  if (this.isNew && !this.verificationCode) {
    this.verificationCode = this.generateVerificationCode();
  }
  
  next();
});

// Method to generate verification code
certificateSchema.methods.generateVerificationCode = function() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// Method to check if certificate is valid
certificateSchema.methods.isValid = function() {
  if (this.status !== 'issued') return false;
  if (this.expiryDate && new Date() > this.expiryDate) return false;
  return true;
};

// Method to get certificate URL
certificateSchema.methods.getCertificateUrl = function() {
  return `${process.env.CLIENT_URL}/certificate/${this.verificationCode}`;
};

// Method to get verification URL
certificateSchema.methods.getVerificationUrl = function() {
  return `${process.env.CLIENT_URL}/verify/${this.verificationCode}`;
};

// Method to calculate completion percentage
certificateSchema.methods.calculateCompletionPercentage = function() {
  if (this.totalProblems === 0) return 0;
  return Math.round((this.completedProblems.length / this.totalProblems) * 100);
};

// Method to add completed problem
certificateSchema.methods.addCompletedProblem = function(problemId, title, difficulty) {
  const existing = this.completedProblems.find(cp => 
    cp.problemId.toString() === problemId.toString()
  );
  
  if (!existing) {
    this.completedProblems.push({
      problemId,
      title,
      difficulty,
      completedAt: new Date()
    });
    
    this.completionPercentage = this.calculateCompletionPercentage();
  }
};

// Method to check if module is complete
certificateSchema.methods.isModuleComplete = function() {
  return this.completionPercentage >= 100;
};

// Method to get certificate data for PDF generation
certificateSchema.methods.getCertificateData = function() {
  return {
    certificateNumber: this.certificateNumber,
    userName: this.user.name,
    moduleName: this.moduleName,
    issueDate: this.issueDate,
    completionPercentage: this.completionPercentage,
    totalProblems: this.totalProblems,
    completedProblems: this.completedProblems.length,
    signatures: this.signatures,
    verificationCode: this.verificationCode,
    content: this.content,
    design: this.design
  };
};

// Static method to verify certificate
certificateSchema.statics.verify = function(verificationCode) {
  return this.findOne({ verificationCode, status: 'issued' })
    .populate('user', 'name email')
    .populate('issuedBy', 'name');
};

// Static method to get user certificates
certificateSchema.statics.getUserCertificates = function(userId) {
  return this.find({ user: userId })
    .sort({ issueDate: -1 });
};

// Static method to get certificates by module
certificateSchema.statics.getByModule = function(module) {
  return this.find({ module, status: 'issued' })
    .populate('user', 'name email')
    .sort({ issueDate: -1 });
};

// Static method to get certificates by status
certificateSchema.statics.getByStatus = function(status) {
  return this.find({ status })
    .populate('user', 'name email')
    .populate('issuedBy', 'name')
    .sort({ issueDate: -1 });
};

// Static method to generate certificate for user
certificateSchema.statics.generateCertificate = async function(userId, module, moduleName, totalProblems) {
  const User = mongoose.model('User');
  const user = await User.findById(userId);
  
  if (!user) {
    throw new Error('User not found');
  }
  
  // Check if certificate already exists
  const existingCertificate = await this.findOne({ user: userId, module });
  if (existingCertificate) {
    throw new Error('Certificate already exists for this module');
  }
  
  // Get completed problems for this module
  const completedProblems = user.solvedProblems.filter(sp => {
    // This would need to be enhanced based on how problems are categorized
    return sp.problem && sp.problem.category === module;
  });
  
  const completionPercentage = totalProblems > 0 ? 
    Math.round((completedProblems.length / totalProblems) * 100) : 0;
  
  // Create certificate
  const certificate = new this({
    user: userId,
    module,
    moduleName,
    totalProblems,
    completionPercentage,
    completedProblems: completedProblems.map(cp => ({
      problemId: cp.problemId,
      title: cp.title || 'Problem',
      difficulty: cp.difficulty || 'medium',
      completedAt: cp.solvedAt
    })),
    status: completionPercentage >= 100 ? 'issued' : 'pending'
  });
  
  return certificate.save();
};

module.exports = mongoose.model('Certificate', certificateSchema);
