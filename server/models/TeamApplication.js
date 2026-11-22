// ============================================================
// TEAM APPLICATION MODEL
// Tracks requests from participants to join a team.
// Compound unique index prevents the same user applying twice to the same team.
// On acceptance: applicant added to team.memberIds and team Conversation.
// ============================================================
const mongoose = require('mongoose');

const teamApplicationSchema = new mongoose.Schema(
  {
    teamId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Team',
      required: true,
    },
    applicantId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },
    positionApplied: {
      type:     String,
      required: [true, 'Position applied for is required'],
    },
    message: {
      type:      String,
      required:  [true, 'Application message is required'],
      maxlength: [500, 'Application message cannot exceed 500 characters'],
    },
    status: {
      type:    String,
      enum:    ['Pending', 'Accepted', 'Rejected'],
      default: 'Pending',
    },
  },
  { timestamps: true }
);

// ── Prevents duplicate applications from the same user to the same team ─
teamApplicationSchema.index({ teamId: 1, applicantId: 1 }, { unique: true });

module.exports = mongoose.model('TeamApplication', teamApplicationSchema);
