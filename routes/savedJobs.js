const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const { getSavedJobs, saveJob, unsaveJob } = require('../controllers/savedJobController');

router.get('/', auth, getSavedJobs);
router.post('/', auth, saveJob);
router.delete('/', auth, unsaveJob);

module.exports = router;
