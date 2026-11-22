// ============================================================
// MESSAGE MODEL
// Individual chat messages stored per conversation.
// readBy tracks which participants have read the message
// for unread count display in the conversation list.
// ============================================================
const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    conversationId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Conversation',
      required: true,
    },
    senderId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },
    content: {
      type:     String,
      required: [true, 'Message content cannot be empty'],
      trim:     true,
    },
    // Array of user IDs who have read this message
    readBy: [{
      type: mongoose.Schema.Types.ObjectId,
      ref:  'User',
    }],
  },
  { timestamps: true }
);

// ── Index for paginated message fetching ─────────────────────
// GET /api/conversations/:id/messages sorts by newest
messageSchema.index({ conversationId: 1, createdAt: -1 });

module.exports = mongoose.model('Message', messageSchema);
