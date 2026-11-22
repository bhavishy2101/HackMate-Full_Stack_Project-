const express = require('express');
const router  = express.Router();
const { sendInvitation, getMyInvitations, respondToInvitation } = require('../controllers/invitationController');
const { protect } = require('../middleware/authMiddleware');

router.post('/',     protect, sendInvitation);
router.get('/my',    protect, getMyInvitations);
router.patch('/:id', protect, respondToInvitation);

module.exports = router;
