// ============================================================
// CHAT CONTROLLER
// REST API for conversation management.
// Real-time messaging is handled by Socket.IO (socketHandler.js).
// ============================================================
const Conversation = require('../models/Conversation');
const Message      = require('../models/Message');
const AppError     = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// ── GET /api/conversations ────────────────────────────────────
// List all conversations with unread message counts
const getConversations = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const conversations = await Conversation.find({
    participantIds: userId,
  })
    .populate('participantIds', 'name avatarUrl')
    .populate('teamId',         'name leaderId members')
    .sort({ lastMessageAt: -1 });

  // Filter out unauthorized team chats and invalid/self 1-on-1 conversations
  const authorizedConversations = conversations.filter((conv) => {
    if (!conv.isTeamChat) {
      const validParticipants = (conv.participantIds || []).filter((p) => p && p._id);
      const hasCurrentUser = validParticipants.some((p) => p._id.toString() === userId);
      const hasOtherUser = validParticipants.some((p) => p._id.toString() !== userId);
      return validParticipants.length === 2 && hasCurrentUser && hasOtherUser;
    }
    if (!conv.teamId) return false;
    const isLeader = conv.teamId.leaderId?.toString() === userId;
    const isMember = Array.isArray(conv.teamId.members) &&
      conv.teamId.members.some((m) => (m.userId || m).toString() === userId);
    return isLeader || isMember;
  });

  // Attach unread count for each conversation
  const conversationsWithUnread = await Promise.all(
    authorizedConversations.map(async (conv) => {
      const unreadCount = await Message.countDocuments({
        conversationId: conv._id,
        readBy:         { $nin: [userId] }, // Messages not in readBy array for this user
      });
      return { ...conv.toObject(), unreadCount };
    })
  );

  res.status(200).json({ success: true, data: { conversations: conversationsWithUnread } });
});

// ── POST /api/conversations ───────────────────────────────────
// Start or retrieve a 1-to-1 DM conversation
const getOrCreateConversation = asyncHandler(async (req, res, next) => {
  const { participantId } = req.body;
  const myId = req.user.id;

  if (participantId === myId) {
    return next(new AppError('Cannot start a conversation with yourself.', 400));
  }

  // Find existing 1-to-1 conversation (not a team chat)
  let conversation = await Conversation.findOne({
    isTeamChat:     false,
    participantIds: { $all: [myId, participantId], $size: 2 },
  }).populate('participantIds', 'name avatarUrl');

  if (!conversation) {
    conversation = await Conversation.create({
      participantIds: [myId, participantId],
      isTeamChat: false,
    });
    conversation = await conversation.populate('participantIds', 'name avatarUrl');
  }

  res.status(200).json({ success: true, data: { conversation } });
});

// ── GET /api/conversations/:id/messages ───────────────────────
// Paginated message history (oldest first for chat display)
const getMessages = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { page = 1, limit = 50 } = req.query;

  const conversation = await Conversation.findById(id);
  if (!conversation) return next(new AppError('Conversation not found.', 404));

  // Authorization: must be a participant
  if (!conversation.participantIds.some((pid) => pid.toString() === req.user.id)) {
    return next(new AppError('Not authorized for this conversation.', 403));
  }

  const pageNum  = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const skip     = (pageNum - 1) * limitNum;

  const [messages, total] = await Promise.all([
    Message.find({ conversationId: id })
      .populate('senderId', 'name avatarUrl')
      .sort({ createdAt: 1 }) // Oldest first (chat order)
      .skip(skip)
      .limit(limitNum),
    Message.countDocuments({ conversationId: id }),
  ]);

  // Mark all fetched messages as read by this user
  await Message.updateMany(
    { conversationId: id, readBy: { $nin: [req.user.id] } },
    { $addToSet: { readBy: req.user.id } }
  );

  res.status(200).json({
    success: true,
    data: { messages, pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) } },
  });
});

module.exports = { getConversations, getOrCreateConversation, getMessages };
