const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema(
  {
    // All users in this conversation (2 for DM, N for team chat)
    participantIds: [{
      type: mongoose.Schema.Types.ObjectId,
      ref:  'User',
    }],
    // References the Team if this is a team group chat
    teamId: {
      type:    mongoose.Schema.Types.ObjectId,
      ref:     'Team',
      default: null,
    },
    isTeamChat: { type: Boolean, default: false },
    // Cached preview of last message for conversation list UI
    lastMessage:   { type: String, default: '' },
    lastMessageAt: { type: Date,   default: null },
  },
  { timestamps: true }
);

// Index for fetching all conversations a user is part of
conversationSchema.index({ participantIds: 1 });
conversationSchema.index({ teamId: 1 });

module.exports = mongoose.model('Conversation', conversationSchema);
