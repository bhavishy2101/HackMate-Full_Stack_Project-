const express = require('express');
const router  = express.Router();
const { getMatchedUsers, getMatchedTeams } = require('../controllers/matchingController');
const { protect } = require('../middleware/authMiddleware');

router.get('/users', protect, getMatchedUsers);
router.get('/teams', protect, getMatchedTeams);

module.exports = router;
