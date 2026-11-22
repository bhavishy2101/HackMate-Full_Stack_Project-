const express = require('express');
const router  = express.Router();
const { getHackathons, getMySubmissions, getHackathonById, createHackathon, updateHackathon, deleteHackathon, toggleInterest } = require('../controllers/hackathonController');
const { protect }    = require('../middleware/authMiddleware');
const { restrictTo } = require('../middleware/roleMiddleware');
const { upload }     = require('../middleware/uploadMiddleware');
const { hackathonSubmitLimiter } = require('../middleware/rateLimiter');

router.get('/',               getHackathons);
router.get('/my-submissions', protect, getMySubmissions);
router.get('/:id',            getHackathonById);
router.post('/',              protect, hackathonSubmitLimiter, upload.single('banner'), createHackathon);
router.put('/:id',            protect, upload.single('banner'), updateHackathon);
router.delete('/:id',         protect, restrictTo('admin'), deleteHackathon);
router.post('/:id/interest',  protect, toggleInterest);

module.exports = router;
