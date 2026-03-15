const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middlewares/validate');
const {
  getJobs,
  getJob,
  createJob,
  updateJob,
  deleteJob,
  getMyJobs,
} = require('../controllers/jobController');
const auth = require('../middlewares/auth');
const role = require('../middlewares/role');

// Validation rules
const jobValidation = [
  body('title').notEmpty().withMessage('Title is required'),
  body('company').notEmpty().withMessage('Company is required'),
  body('type').isIn(['full-time', 'part-time', 'internship', 'contract']).withMessage('Invalid job type'),
  body('location').notEmpty().withMessage('Location is required'),
  body('salaryMin').isNumeric().withMessage('Salary min must be a number'),
  body('salaryMax').isNumeric().withMessage('Salary max must be a number'),
  body('description').notEmpty().withMessage('Description is required'),
  body('deadline').isISO8601().withMessage('Invalid deadline date'),
];

// Routes
router.get('/', getJobs);
router.get('/:id', getJob);
router.post('/', auth, role('recruiter', 'admin'), jobValidation, validate, createJob);
router.put('/:id', auth, role('recruiter', 'admin'), jobValidation, validate, updateJob);
router.delete('/:id', auth, role('recruiter', 'admin'), deleteJob);
router.get('/my/jobs', auth, role('recruiter', 'admin'), getMyJobs);

module.exports = router;