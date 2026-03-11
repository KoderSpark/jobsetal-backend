const express = require('express');
const router = express.Router();

router.use('/auth', require('./auth'));
router.use('/jobs', require('./jobs'));
router.use('/applications', require('./applications'));
router.use('/admin', require('./admin'));
router.use('/admin', require('./adminAuth'));
router.use('/uploads', require('./uploads'));
router.use('/saved-jobs', require('./savedJobs'));
router.use('/queries', require('./queries'));

module.exports = router;