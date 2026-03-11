const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const recruiterSchema = new mongoose.Schema({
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
  company: {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    website: {
      type: String,
      required: true,
      trim: true,
    },
    size: {
      type: String,
      enum: ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'],
    },
    industry: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      maxlength: 1000,
    },
    location: {
      type: String,
      trim: true,
    },
    logo: {
      type: String, // URL to company logo
    },
  },
  contactNumber: {
    type: String,
    trim: true,
  },
  designation: {
    type: String,
    trim: true,
  },
  socialMedia: {
    linkedin: {
      type: String,
      required: true,
      trim: true,
    },
    twitter: {
      type: String,
      trim: true,
    },
    facebook: {
      type: String,
      trim: true,
    },
    instagram: {
      type: String,
      trim: true,
    },
  },
  hiringPreferences: {
    departments: [{
      type: String,
      trim: true,
    }],
    jobTypes: [{
      type: String,
      enum: ['internship', 'full-time', 'part-time', 'contract', 'remote', 'hybrid', 'onsite'],
    }],
    hiringFrequency: {
      type: String,
      enum: ['one-time', 'monthly', 'quarterly', 'ongoing'],
    },
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  isApproved: {
    type: Boolean,
    default: false,
  },
  postedJobs: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
  }],
  verificationDocuments: [{
    type: {
      type: String,
      enum: ['business_license', 'company_id', 'tax_certificate'],
    },
    url: String,
    uploadedAt: {
      type: Date,
      default: Date.now,
    },
  }],
}, {
  timestamps: true,
});

// Hash password before saving
recruiterSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password
recruiterSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('Recruiter', recruiterSchema);