// ============================================================
// CHAT CONTROLLER
// REST API for conversation management.
// Real-time messaging is handled by Socket.IO (socketHandler.js).
// ============================================================
const Conversation = require('../models/Conversation');
const Message      = require('../models/Message');
const Team         = require('../models/Team');
const AppError     = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const maskParticipant = (p, viewerRole) => {
  if (!p || typeof p !== 'object') return p;
  const obj = typeof p.toObject === 'function' ? p.toObject() : { ...p };
  if (obj.role === 'admin' && viewerRole !== 'admin') {
    return { _id: obj._id, name: 'HackMate Admin', avatarUrl: '', isAdmin: true };
  }
  const { role, ...rest } = obj;
  return rest;
};

// ── GET /api/conversations ────────────────────────────────────
// List all conversations with unread message counts
const getConversations = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const viewerRole = req.user.role;

  const conversations = await Conversation.find({
    participantIds: userId,
  })
    .populate('participantIds', 'name avatarUrl role')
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
    if (viewerRole === 'admin') return true;
    const isLeader = conv.teamId.leaderId?.toString() === userId;
    const isMember = Array.isArray(conv.teamId.members) &&
      conv.teamId.members.some((m) => (m.userId || m).toString() === userId);
    return isLeader || isMember;
  });

  // Attach unread count and mask admin identities for non-admins
  const conversationsWithUnread = await Promise.all(
    authorizedConversations.map(async (conv) => {
      const unreadCount = await Message.countDocuments({
        conversationId: conv._id,
        readBy:         { $nin: [userId] },
      });
      const convObj = conv.toObject();
      convObj.participantIds = (convObj.participantIds || []).map((p) => maskParticipant(p, viewerRole));
      return { ...convObj, unreadCount };
    })
  );

  res.status(200).json({ success: true, data: { conversations: conversationsWithUnread } });
});

// ── POST /api/conversations ───────────────────────────────────
// Start or retrieve a 1-to-1 DM conversation (or team chat for admins)
const getOrCreateConversation = asyncHandler(async (req, res, next) => {
  const { participantId, teamId } = req.body;
  const myId = req.user.id;
  const viewerRole = req.user.role;

  // Admin opening a team chat directly
  if (teamId) {
    if (viewerRole !== 'admin') {
      return next(new AppError('Only team members or admins can open team chats.', 403));
    }
    const team = await Team.findById(teamId).select('_id name leaderId memberIds');
    if (!team) return next(new AppError('Team not found.', 404));

    let conversation = await Conversation.findOne({ isTeamChat: true, teamId });
    if (!conversation) {
      conversation = await Conversation.create({
        participantIds: [...new Set([team.leaderId.toString(), ...(team.memberIds || []).map((id) => id.toString()), myId])],
        teamId,
        isTeamChat: true,
        lastMessage: 'Admin joined the team chat.',
        lastMessageAt: new Date(),
      });
    } else if (!conversation.participantIds.some((id) => id.toString() === myId)) {
      conversation.participantIds.push(myId);
      await conversation.save();
    }

    conversation = await conversation.populate([
      { path: 'participantIds', select: 'name avatarUrl role' },
      { path: 'teamId', select: 'name' },
    ]);
    return res.status(200).json({ success: true, data: { conversation } });
  }

  if (participantId === myId) {
    return next(new AppError('Cannot start a conversation with yourself.', 400));
  }

  // Find existing 1-to-1 conversation (not a team chat)
  let conversation = await Conversation.findOne({
    isTeamChat:     false,
    participantIds: { $all: [myId, participantId], $size: 2 },
  }).populate('participantIds', 'name avatarUrl role');

  if (!conversation) {
    conversation = await Conversation.create({
      participantIds: [myId, participantId],
      isTeamChat: false,
    });
    conversation = await conversation.populate('participantIds', 'name avatarUrl role');
  }

  const convObj = conversation.toObject();
  convObj.participantIds = (convObj.participantIds || []).map((p) => maskParticipant(p, viewerRole));

  res.status(200).json({ success: true, data: { conversation: convObj } });
});

// ── GET /api/conversations/:id/messages ───────────────────────
// Paginated message history (oldest first for chat display)
const getMessages = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { page = 1, limit = 50 } = req.query;

  const conversation = await Conversation.findById(id);
  if (!conversation) return next(new AppError('Conversation not found.', 404));

  // Authorization: must be a participant or admin
  const isParticipant = conversation.participantIds.some((pid) => pid.toString() === req.user.id);
  if (!isParticipant && req.user.role !== 'admin') {
    return next(new AppError('Not authorized for this conversation.', 403));
  }

  const pageNum  = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const skip     = (pageNum - 1) * limitNum;

  const [messages, total] = await Promise.all([
    Message.find({ conversationId: id })
      .populate('senderId', 'name avatarUrl role')
      .sort({ createdAt: 1 }) // Oldest first (chat order)
      .skip(skip)
      .limit(limitNum),
    Message.countDocuments({ conversationId: id }),
  ]);

  const maskedMessages = messages.map((m) => {
    const msgObj = m.toObject();
    msgObj.senderId = maskParticipant(msgObj.senderId, req.user.role);
    return msgObj;
  });

  res.status(200).json({
    success: true,
    data: {
      messages: maskedMessages,
      pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
    },
  });
});

module.exports = { getConversations, getOrCreateConversation, getMessages };
