// ============================================================
// REPORT MODEL
// Allows participants to flag inappropriate users, teams, or hackathons.
// Admin can resolve reports from the Admin Dashboard.
// ============================================================
const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    reporterId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },
    // Which type of entity is being reported
    targetType: {
      type:     String,
      enum:     ['User', 'Team', 'Hackathon'],
      required: true,
    },
    // The ObjectId of the reported entity (User, Team, or Hackathon)
    reportedEntityId: {
      type:     mongoose.Schema.Types.ObjectId,
      required: true,
    },
    reason: {
      type:     String,
      required: [true, 'Reason for report is required'],
    },
    status: {
      type:    String,
      enum:    ['Pending', 'Resolved', 'Dismissed'],
      default: 'Pending',
    },
    // Admin who reviewed this report (null until reviewed)
    reviewedBy: {
      type:    mongoose.Schema.Types.ObjectId,
      ref:     'User',
      default: null,
    },
  },
  { timestamps: true }
);

// ── Index for admin report management ─────────────────────────
reportSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Report', reportSchema);
