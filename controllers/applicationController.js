const Application = require('../models/Application');
const Job = require('../models/Job');

// @desc    Apply for a job
// @route   POST /api/applications
// @access  Private (Candidate)
const applyForJob = async (req, res) => {
  try {
    const { jobId } = req.body;

    // Check if job exists and is active
    const job = await Job.findById(jobId);
    if (!job || !job.isActive) {
      return res.status(404).json({ message: 'Job not found or inactive' });
    }

    // Check if already applied
    const existingApplication = await Application.findOne({
      job: jobId,
      candidate: req.user._id,
    });

    if (existingApplication) {
      return res.status(400).json({ message: 'Already applied for this job' });
    }

    const application = new Application({
      job: jobId,
      candidate: req.user._id,
      resumeUrl: req.user.profile?.resume,
    });

    const createdApplication = await application.save();
    await createdApplication.populate([
      { path: 'job', select: 'title company' },
      { path: 'candidate', select: 'name email profile', model: 'Candidate' },
    ]);

    const appWithId = {
      id: createdApplication._id,
      ...createdApplication.toObject(),
      _id: undefined,
    };
    res.status(201).json(appWithId);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get my applications
// @route   GET /api/applications/my
// @access  Private (Candidate)
const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ candidate: req.user._id })
      .populate({
        path: 'job',
        select: 'title company location type postedBy',
        populate: { path: 'postedBy', select: 'name email contactNumber profile' },
      })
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

// @desc    Get applications for my jobs
// @route   GET /api/applications/recruiter
// @access  Private (Recruiter/Admin)
const getApplicationsForMyJobs = async (req, res) => {
  try {
    // Find jobs posted by the recruiter
    const jobs = await Job.find({ postedBy: req.user._id }).select('_id');
    const jobIds = jobs.map(job => job._id);

    const applications = await Application.find({ job: { $in: jobIds } })
      .populate('job', 'title company')
      .populate({ path: 'candidate', select: 'name email profile', model: 'Candidate' })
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

// @desc    Get all applications
// @route   GET /api/applications
// @access  Private (Admin)
const getAllApplications = async (req, res) => {
  try {
    const applications = await Application.find()
      .populate('job', 'title company')
      .populate({ path: 'candidate', select: 'name email profile', model: 'Candidate' })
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

// @desc    Update application status
// @route   PUT /api/applications/:id
// @access  Private (Recruiter/Admin)
const updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const application = await Application.findById(req.params.id).populate('job');

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Check if user owns the job or is admin
    if (application.job.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    application.status = status;
    await application.save();

    await application.populate([
      { path: 'job', select: 'title company' },
      { path: 'candidate', select: 'name email profile', model: 'Candidate' },
    ]);

    const appWithId = {
      id: application._id,
      ...application.toObject(),
      _id: undefined,
    };
    res.json(appWithId);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Withdraw my application
// @route   PUT /api/applications/:id/withdraw
// @access  Private (Candidate)
const withdrawMyApplication = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Ensure the current user owns this application
    if (application.candidate.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    application.status = 'withdrawn';
    await application.save();

    await application.populate([
      { path: 'job', select: 'title company' },
      { path: 'candidate', select: 'name email profile', model: 'Candidate' },
    ]);

    const appWithId = {
      id: application._id,
      ...application.toObject(),
      _id: undefined,
    };
    res.json(appWithId);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete my application (candidate withdraw by deletion)
// @route   DELETE /api/applications/:id
// @access  Private (Candidate)
const deleteMyApplication = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    if (application.candidate.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await application.deleteOne();
    res.json({ message: 'Application removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  applyForJob,
  getMyApplications,
  getApplicationsForMyJobs,
  getAllApplications,
  updateApplicationStatus,
  withdrawMyApplication,
  deleteMyApplication,
};