const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  company: {
    type: String,
    required: true,
    trim: true,
  },
  location: {
    type: String,
    required: true,
    trim: true,
  },
  type: {
    type: String,
    enum: ['full-time', 'part-time', 'internship', 'contract'],
    required: true,
  },
  category: {
    type: String,
    trim: true,
  },
  workMode: {
    type: String,
    enum: ['on-site', 'hybrid', 'remote'],
    default: 'on-site',
  },
  remote: {
    type: Boolean,
    default: false,
  },
  numberOfOpenings: {
    type: Number,
    default: 1,
    min: 1,
  },
  salaryMin: {
    type: Number,
    required: true,
  },
  salaryMax: {
    type: Number,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  requirements: [
    {
      type: String,
    }
  ],
  responsibilities: [
    {
      type: String,
    }
  ],
  requiredSkills: [
    {
      type: String,
    }
  ],
  preferredSkills: [
    {
      type: String,
    }
  ],
  experienceRequired: {
    type: String,
    trim: true,
  },
  educationRequirement: {
    type: String,
    trim: true,
  },
  employmentLevel: {
    type: String,
    enum: ['entry', 'mid', 'senior', 'manager'],
  },
  tags: [
    {
      type: String,
    }
  ],
  deadline: {
    type: Date,
    required: true,
  },
  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Job', jobSchema);