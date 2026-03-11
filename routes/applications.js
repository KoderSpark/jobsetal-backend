const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  applyForJob,
  getMyApplications,
  getApplicationsForMyJobs,
  getAllApplications,
  updateApplicationStatus,
  withdrawMyApplication,
  deleteMyApplication,
} = require('../controllers/applicationController');
const auth = require('../middlewares/auth');
const role = require('../middlewares/role');

// Validation rules
const applyValidation = [
  body('jobId').isMongoId().withMessage('Invalid job ID'),
];

const statusValidation = [
  body('status').isIn(['pending', 'accepted', 'rejected', 'withdrawn']).withMessage('Invalid status'),
];

// Routes
router.post('/', auth, role('candidate'), applyValidation, applyForJob);
router.get('/my', auth, role('candidate'), getMyApplications);
router.get('/recruiter', auth, role('recruiter', 'admin'), getApplicationsForMyJobs);
router.get('/', auth, role('admin'), getAllApplications);
router.put('/:id', auth, role('recruiter', 'admin'), statusValidation, updateApplicationStatus);
// Candidate can withdraw their own application
router.put('/:id/withdraw', auth, role('candidate'), withdrawMyApplication);
// Candidate can delete their own application
router.delete('/:id', auth, role('candidate'), deleteMyApplication);

module.exports = router;