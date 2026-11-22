const express = require('express');
const router  = express.Router();
const { getConversations, getOrCreateConversation, getMessages } = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

router.get('/',              protect, getConversations);
router.post('/',             protect, getOrCreateConversation);
router.get('/:id/messages',  protect, getMessages);

module.exports = router;
