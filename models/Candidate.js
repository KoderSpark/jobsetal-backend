const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const candidateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
  },
  avatar: {
    type: String,
  },
  profile: {
    // Basic Information
    contactNumber: {
      type: String,
      trim: true,
    },
    dateOfBirth: Date,
    gender: {
      type: String,
      enum: ['male', 'female', 'other', 'prefer-not-to-say'],
    },
    location: {
      type: String,
      trim: true,
    },
    bio: {
      type: String,
      maxlength: 1000,
    },
    summary: {
      type: String,
      maxlength: 500,
    },

    // Education
    education: [{
      qualification: {
        type: String,
        enum: ['Bachelor\'s', 'Master\'s', 'PhD', 'Diploma', 'Certificate'],
        required: true,
      },
      course: {
        type: String,
        required: true,
        trim: true,
      },
      institution: {
        type: String,
        required: true,
        trim: true,
      },
      startYear: {
        type: String,
        required: true,
      },
      endYear: String,
      percentage: String,
    }],

    // Experience
    experience: [{
      company: {
        type: String,
        required: true,
        trim: true,
      },
      role: {
        type: String,
        required: true,
        trim: true,
      },
      startDate: {
        type: Date,
        required: true,
      },
      endDate: Date,
      description: String,
      achievements: String,
    }],

    // Skills
    skills: [{
      name: {
        type: String,
        required: true,
        trim: true,
      },
      type: {
        type: String,
        enum: ['primary', 'secondary'],
        default: 'primary',
      },
      proficiency: {
        type: String,
        enum: ['beginner', 'intermediate', 'advanced', 'expert'],
        default: 'intermediate',
      },
    }],

    // Projects
    projects: [{
      title: {
        type: String,
        required: true,
        trim: true,
      },
      description: {
        type: String,
        required: true,
      },
      techStack: String,
      link: String,
    }],

    // Certificates
    certificates: [{
      name: {
        type: String,
        required: true,
        trim: true,
      },
      issuer: {
        type: String,
        required: true,
        trim: true,
      },
      issueDate: {
        type: Date,
        required: true,
      },
    }],

    // Languages
    languages: [String],

    // Social Links
    linkedin: String,
    github: String,
    portfolio: String,
    website: String,

    // Documents
    resume: {
      type: String, // URL to resume file
    },
  },
  applications: [{
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
    },
    status: {
      type: String,
      // Consolidate positive statuses to 'accepted'
      enum: ['applied', 'accepted', 'rejected'],
      default: 'applied',
    },
    appliedAt: {
      type: Date,
      default: Date.now,
    },
  }],
  savedJobs: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
  }],
  isProfileComplete: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

// Hash password before saving
candidateSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password
candidateSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('Candidate', candidateSchema);