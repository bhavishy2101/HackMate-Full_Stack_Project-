const express = require('express');
const router  = express.Router();
const { getMyApplications, updateApplicationStatus } = require('../controllers/applicationController');
const { protect } = require('../middleware/authMiddleware');

router.get('/my',    protect, getMyApplications);
router.patch('/:id', protect, updateApplicationStatus);

module.exports = router;
