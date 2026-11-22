const express = require('express');
const router  = express.Router();
const { getTeams, getTeamById, createTeam, updateTeam, deleteTeam } = require('../controllers/teamController');
const { applyToTeam } = require('../controllers/applicationController');
const { protect }     = require('../middleware/authMiddleware');

router.get('/',        getTeams);
router.post('/',       protect, createTeam);
router.get('/:id',     getTeamById);
router.put('/:id',     protect, updateTeam);
router.delete('/:id',  protect, deleteTeam);
router.post('/:id/apply', protect, applyToTeam);

module.exports = router;
