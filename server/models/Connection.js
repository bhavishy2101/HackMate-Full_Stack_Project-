// ============================================================
// CONNECTION MODEL
// 1-to-1 connection request between participants (like LinkedIn connect).
// A Connection being Accepted creates a Conversation between the two users.
// ============================================================
const mongoose = require('mongoose');

const connectionSchema = new mongoose.Schema(
  {
    // userOneId is always the person who sent the request
    userOneId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },
    userTwoId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },
    status: {
      type:    String,
      enum:    ['Pending', 'Accepted', 'Rejected'],
      default: 'Pending',
    },
  },
  { timestamps: true }
);

// ── Prevents duplicate connection requests ────────────────────
connectionSchema.index({ userOneId: 1, userTwoId: 1 }, { unique: true });

module.exports = mongoose.model('Connection', connectionSchema);
