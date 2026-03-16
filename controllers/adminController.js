const User = require('../models/User');
const Recruiter = require('../models/Recruiter');
const Candidate = require('../models/Candidate');
const Job = require('../models/Job');
const Application = require('../models/Application');

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin)
const getUsers = async (req, res) => {
  try {
    // Fetch users from all collections
    const [candidates, recruiters] = await Promise.all([
      Candidate.find().select('-password').sort({ createdAt: -1 }),
      Recruiter.find().select('-password').sort({ createdAt: -1 })
    ]);

    // Transform candidates
    const transformedCandidates = candidates.map(candidate => ({
      id: candidate._id,
      name: candidate.name,
      email: candidate.email,
      role: 'candidate',
      avatar: candidate.avatar,
      isApproved: true, // Candidates are always approved
      createdAt: candidate.createdAt
    }));

    // Transform recruiters
    const transformedRecruiters = recruiters.map(recruiter => ({
      id: recruiter._id,
      name: recruiter.name,
      email: recruiter.email,
      role: 'recruiter',
      avatar: recruiter.avatar,
      isApproved: recruiter.isApproved,
      company: recruiter.company?.name,
      createdAt: recruiter.createdAt
    }));

    // Combine all users and sort by creation date
    const allUsers = [...transformedCandidates, ...transformedRecruiters]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json(allUsers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user by ID with full details
// @route   GET /api/admin/users/:id
// @access  Private (Admin)
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    // Try to find in Recruiter collection first
    let user = await Recruiter.findById(id).select('-password');
    if (user) {
      return res.json({
        id: user._id,
        name: user.name,
        email: user.email,
        role: 'recruiter',
        avatar: user.avatar,
        isApproved: user.isApproved,
        contactNumber: user.contactNumber,
        designation: user.designation,
        company: user.company,
        hiringPreferences: user.hiringPreferences,
        socialMedia: user.socialMedia,
        createdAt: user.createdAt
      });
    }

    // Try Candidate collection
    user = await Candidate.findById(id).select('-password');
    if (user) {
      return res.json({
        id: user._id,
        name: user.name,
        email: user.email,
        role: 'candidate',
        avatar: user.avatar,
        isApproved: true,
        profile: user.profile,
        createdAt: user.createdAt
      });
    }

    res.status(404).json({ message: 'User not found' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Approve or reject recruiter
// @route   PUT /api/admin/users/:id/approve
// @access  Private (Admin)
const approveRecruiter = async (req, res) => {
  try {
    const { isApproved } = req.body;
    const recruiter = await Recruiter.findById(req.params.id);

    if (!recruiter) {
      return res.status(404).json({ message: 'Recruiter not found' });
    }

    recruiter.isApproved = isApproved;
    await recruiter.save();

    res.json({ message: `Recruiter ${isApproved ? 'approved' : 'rejected'}` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Check Recruiter collection first
    const recruiter = await Recruiter.findById(id);
    if (recruiter) {
      // Find all jobs posted by this recruiter to cascade-delete applications
      const recruiterJobs = await Job.find({ postedBy: id }).select('_id');
      const jobIds = recruiterJobs.map(j => j._id);
      // Delete all applications that reference those jobs
      if (jobIds.length > 0) {
        await Application.deleteMany({ job: { $in: jobIds } });
      }
      // Delete all jobs posted by this recruiter
      await Job.deleteMany({ postedBy: id });
      await Recruiter.findByIdAndDelete(id);
      return res.json({ message: 'Recruiter and related records removed' });
    }

    // Check Candidate collection
    const candidate = await Candidate.findById(id);
    if (candidate) {
      // Delete all applications submitted by this candidate
      await Application.deleteMany({ candidate: id });
      await Candidate.findByIdAndDelete(id);
      return res.json({ message: 'Candidate and related records removed' });
    }

    return res.status(404).json({ message: 'User not found' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all jobs
// @route   GET /api/admin/jobs
// @access  Private (Admin)
const getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find().populate('postedBy', 'name email').sort({ createdAt: -1 });
    const jobsWithId = jobs.map(job => ({
      id: job._id,
      ...job.toObject(),
      _id: undefined,
    }));
    res.json(jobsWithId);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete any job
// @route   DELETE /api/admin/jobs/:id
// @access  Private (Admin)
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    await Job.findByIdAndDelete(req.params.id);
    res.json({ message: 'Job removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all applications
// @route   GET /api/admin/applications
// @access  Private (Admin)
const getAllApplications = async (req, res) => {
  try {
    const applications = await Application.find()
      .populate('job', 'title company')
      .populate('candidate', 'name email profile')
      .sort({ appliedAt: -1 });

    const appsWithId = applications.map(app => ({
      id: app._id,
      ...app.toObject(),
      _id: undefined,
    }));
    res.json(appsWithId);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getUsers,
  getUserById,
  approveRecruiter,
  deleteUser,
  getAllJobs,
  deleteJob,
  getAllApplications,
};