const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true,
  },
  candidate: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  appliedAt: {
    type: Date,
    default: Date.now,
  },
  status: {
    type: String,
    // Consolidated statuses: pending -> in review, accepted -> accepted, rejected -> rejected, withdrawn -> withdrawn
    enum: ['pending', 'accepted', 'rejected', 'withdrawn'],
    default: 'pending',
  },
  resumeUrl: {
    type: String,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Application', applicationSchema);