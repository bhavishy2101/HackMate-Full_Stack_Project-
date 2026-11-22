// ============================================================
// INVITATION MODEL
// Team leaders proactively invite candidates they found via Smart Match.
// Opposite flow to TeamApplication: leader → candidate instead of candidate → team.
// ============================================================
const mongoose = require('mongoose');

const invitationSchema = new mongoose.Schema(
  {
    senderId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },
    receiverId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },
    teamId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Team',
      required: true,
    },
    roleOffered: {
      type:    String,
      default: '',
    },
    message: {
      type:    String,
      default: '',
    },
    status: {
      type:    String,
      enum:    ['Pending', 'Accepted', 'Declined'],
      default: 'Pending',
    },
  },
  { timestamps: true }
);

// ── Prevents duplicate invitations to the same person for the same team ─
invitationSchema.index({ teamId: 1, receiverId: 1 }, { unique: true });

module.exports = mongoose.model('Invitation', invitationSchema);
