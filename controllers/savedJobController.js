const Candidate = require('../models/Candidate');
const Job = require('../models/Job');

// GET /api/saved-jobs
// Return the authenticated candidate's saved jobs (ids and minimal fields)
const getSavedJobs = async (req, res) => {
	try {
		if (!req.user || req.user.role !== 'candidate') {
			return res.status(403).json({ message: 'Access denied' });
		}
		const candidate = await Candidate.findById(req.user._id)
			.select('savedJobs')
			.populate({ path: 'savedJobs', select: 'title company location type createdAt' });
		if (!candidate) return res.status(404).json({ message: 'Candidate not found' });
		return res.json({ savedJobs: candidate.savedJobs || [] });
	} catch (err) {
		console.error('getSavedJobs error', err);
		return res.status(500).json({ message: 'Failed to fetch saved jobs' });
	}
};

// POST /api/saved-jobs { jobId }
// Save a job for the authenticated candidate
const saveJob = async (req, res) => {
	try {
		if (!req.user || req.user.role !== 'candidate') {
			return res.status(403).json({ message: 'Access denied' });
		}
		const { jobId } = req.body || {};
		if (!jobId) return res.status(400).json({ message: 'jobId is required' });
		const job = await Job.findById(jobId).select('_id');
		if (!job) return res.status(404).json({ message: 'Job not found' });

		const candidate = await Candidate.findById(req.user._id).select('savedJobs');
		if (!candidate) return res.status(404).json({ message: 'Candidate not found' });

		const exists = candidate.savedJobs.some(id => String(id) === String(jobId));
		if (!exists) {
			candidate.savedJobs.push(jobId);
			await candidate.save();
		}

		// Return updated array populated lightly for convenience
		const updated = await Candidate.findById(req.user._id)
			.select('savedJobs')
			.populate({ path: 'savedJobs', select: 'title company location type createdAt' });
		return res.json({ message: 'Job saved', savedJobs: updated.savedJobs || [] });
	} catch (err) {
		console.error('saveJob error', err);
		return res.status(500).json({ message: 'Failed to save job' });
	}
};

// DELETE /api/saved-jobs { jobId }
// Remove a job from the authenticated candidate's saved list
const unsaveJob = async (req, res) => {
	try {
		if (!req.user || req.user.role !== 'candidate') {
			return res.status(403).json({ message: 'Access denied' });
		}
		const { jobId } = req.body || {};
		if (!jobId) return res.status(400).json({ message: 'jobId is required' });

		const candidate = await Candidate.findById(req.user._id).select('savedJobs');
		if (!candidate) return res.status(404).json({ message: 'Candidate not found' });

		candidate.savedJobs = (candidate.savedJobs || []).filter(id => String(id) !== String(jobId));
		await candidate.save();

		const updated = await Candidate.findById(req.user._id)
			.select('savedJobs')
			.populate({ path: 'savedJobs', select: 'title company location type createdAt' });
		return res.json({ message: 'Job removed', savedJobs: updated.savedJobs || [] });
	} catch (err) {
		console.error('unsaveJob error', err);
		return res.status(500).json({ message: 'Failed to remove saved job' });
	}
};

module.exports = { getSavedJobs, saveJob, unsaveJob };
