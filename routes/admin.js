const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getUsers,
  getUserById,
  approveRecruiter,
  deleteUser,
  getAllJobs,
  deleteJob,
  getAllApplications,
} = require('../controllers/adminController');
const adminAuth = require('../middlewares/adminAuth');

// Validation rules
const approveValidation = [
  body('isApproved').isBoolean().withMessage('isApproved must be a boolean'),
];

// Routes
router.get('/users', adminAuth, getUsers);
router.get('/users/:id', adminAuth, getUserById);
router.put('/users/:id/approve', adminAuth, approveValidation, approveRecruiter);
router.delete('/users/:id', adminAuth, deleteUser);
router.get('/jobs', adminAuth, getAllJobs);
router.delete('/jobs/:id', adminAuth, deleteJob);
router.get('/applications', adminAuth, getAllApplications);

module.exports = router;