const mongoose = require('mongoose');

const contestProblemSchema = new mongoose.Schema({
  problem: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Problem',
    required: true
  },
  points: {
    type: Number,
    required: true,
    min: [1, 'Points must be at least 1']
  },
  order: {
    type: Number,
    required: true
  }
});

const contestParticipantSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  joinedAt: {
    type: Date,
    default: Date.now
  },
  score: {
    type: Number,
    default: 0
  },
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
      type: Date
    },
    points: Number,
    attempts: {
      type: Number,
      default: 0
    }
  }],
  rank: {
    type: Number,
    default: 0
  },
  lastSubmissionTime: {
    type: Date
  }
});

const contestSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a contest title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please provide a contest description']
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  // Contest timing
  startTime: {
    type: Date,
    required: [true, 'Please provide contest start time']
  },
  endTime: {
    type: Date,
    required: [true, 'Please provide contest end time']
  },
  duration: {
    type: Number, // minutes
    required: [true, 'Please provide contest duration']
  },
  // Contest configuration
  type: {
    type: String,
    enum: ['practice', 'rated', 'team'],
    default: 'practice'
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard', 'mixed'],
    default: 'mixed'
  },
  maxParticipants: {
    type: Number,
    default: 1000
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  // Contest problems
  problems: [contestProblemSchema],
  // Participants
  participants: [contestParticipantSchema],
  // Contest rules
  rules: [{
    type: String,
    trim: true
  }],
  // Scoring system
  scoringSystem: {
    type: String,
    enum: ['standard', 'dynamic', 'custom'],
    default: 'standard'
  },
  // Contest statistics
  stats: {
    totalParticipants: {
      type: Number,
      default: 0
    },
    totalSubmissions: {
      type: Number,
      default: 0
    },
    totalAcceptedSubmissions: {
      type: Number,
      default: 0
    }
  },
  // Contest creator
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Contest moderators
  moderators: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  // Contest tags
  tags: [{
    type: String,
    trim: true
  }],
  // Contest announcements
  announcements: [{
    message: {
      type: String,
      required: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  // Contest prizes
  prizes: [{
    rank: {
      type: Number,
      required: true
    },
    description: String,
    value: Number
  }],
  // Contest settings
  settings: {
    allowRegistration: {
      type: Boolean,
      default: true
    },
    requireApproval: {
      type: Boolean,
      default: false
    },
    showLeaderboard: {
      type: Boolean,
      default: true
    },
    allowDiscussion: {
      type: Boolean,
      default: true
    },
    allowHints: {
      type: Boolean,
      default: false
    }
  }
}, {
  timestamps: true
});

// Index for better query performance
contestSchema.index({ slug: 1 });
contestSchema.index({ startTime: 1 });
contestSchema.index({ endTime: 1 });
contestSchema.index({ isActive: 1 });
contestSchema.index({ isPublic: 1 });
contestSchema.index({ 'participants.user': 1 });

// Virtual for contest status
contestSchema.virtual('status').get(function() {
  const now = new Date();
  if (now < this.startTime) return 'upcoming';
  if (now >= this.startTime && now <= this.endTime) return 'ongoing';
  return 'ended';
});

// Virtual for contest duration in hours
contestSchema.virtual('durationHours').get(function() {
  return this.duration / 60;
});

// Virtual for time remaining
contestSchema.virtual('timeRemaining').get(function() {
  const now = new Date();
  if (now < this.startTime) {
    return this.startTime.getTime() - now.getTime();
  }
  if (now <= this.endTime) {
    return this.endTime.getTime() - now.getTime();
  }
  return 0;
});

// Method to check if contest is ongoing
contestSchema.methods.isOngoing = function() {
  const now = new Date();
  return now >= this.startTime && now <= this.endTime;
};

// Method to check if contest has started
contestSchema.methods.hasStarted = function() {
  const now = new Date();
  return now >= this.startTime;
};

// Method to check if contest has ended
contestSchema.methods.hasEnded = function() {
  const now = new Date();
  return now > this.endTime;
};

// Method to check if user is registered
contestSchema.methods.isUserRegistered = function(userId) {
  return this.participants.some(p => p.user.toString() === userId.toString());
};

// Method to register user for contest
contestSchema.methods.registerUser = function(userId) {
  if (this.isUserRegistered(userId)) {
    throw new Error('User is already registered for this contest');
  }
  
  if (this.participants.length >= this.maxParticipants) {
    throw new Error('Contest is full');
  }
  
  this.participants.push({
    user: userId,
    score: 0,
    solvedProblems: []
  });
  
  this.stats.totalParticipants++;
  return this.save();
};

// Method to update participant score
contestSchema.methods.updateParticipantScore = function(userId, problemId, submissionId, points) {
  const participant = this.participants.find(p => p.user.toString() === userId.toString());
  
  if (!participant) {
    throw new Error('User is not registered for this contest');
  }
  
  // Check if problem is already solved
  const existingSolution = participant.solvedProblems.find(sp => 
    sp.problemId.toString() === problemId.toString()
  );
  
  if (!existingSolution) {
    participant.solvedProblems.push({
      problemId,
      submissionId,
      solvedAt: new Date(),
      points,
      attempts: 1
    });
    participant.score += points;
  } else {
    existingSolution.attempts++;
  }
  
  participant.lastSubmissionTime = new Date();
  return this.save();
};

// Method to get leaderboard
contestSchema.methods.getLeaderboard = function() {
  return this.participants
    .sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      return a.lastSubmissionTime - b.lastSubmissionTime;
    })
    .map((participant, index) => ({
      ...participant.toObject(),
      rank: index + 1
    }));
};

// Method to get user rank
contestSchema.methods.getUserRank = function(userId) {
  const leaderboard = this.getLeaderboard();
  const participant = leaderboard.find(p => p.user.toString() === userId.toString());
  return participant ? participant.rank : null;
};

// Static method to get upcoming contests
contestSchema.statics.getUpcoming = function(limit = 10) {
  const now = new Date();
  return this.find({
    startTime: { $gt: now },
    isActive: true,
    isPublic: true
  }).sort({ startTime: 1 }).limit(limit);
};

// Static method to get ongoing contests
contestSchema.statics.getOngoing = function() {
  const now = new Date();
  return this.find({
    startTime: { $lte: now },
    endTime: { $gte: now },
    isActive: true
  }).sort({ endTime: 1 });
};

// Static method to get past contests
contestSchema.statics.getPast = function(limit = 10) {
  const now = new Date();
  return this.find({
    endTime: { $lt: now },
    isActive: true
  }).sort({ endTime: -1 }).limit(limit);
};

// Static method to search contests
contestSchema.statics.search = function(query) {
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
  }).sort({ startTime: -1 });
};

module.exports = mongoose.model('Contest', contestSchema);
