// ============================================================
// NOTIFICATION MODEL
// Server-side notification log for each user.
// Notifications are also pushed in real-time via Socket.IO.
// 'link' stores the frontend route to navigate to on click.
// ============================================================
const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipientId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },
    // Notification category used by frontend to show correct icon/color
    type: {
      type: String,
      enum: [
        'INVITATION',           // Received a team invitation
        'APPLICATION_STATUS',   // Your application was accepted/rejected
        'NEW_APPLICATION',      // Someone applied to your team
        'TEAM_UPDATE',          // Team info changed
        'NEW_MESSAGE',          // New chat message received
        'HACKATHON_MODERATION', // Hackathon submission approved/rejected
      ],
      required: true,
    },
    message:  { type: String, required: true }, // Human-readable notification text
    link:     { type: String, default: '' },     // Frontend route (e.g. '/teams/abc123')
    read:     { type: Boolean, default: false }, // false = unread (shown in badge count)
    // Optional reference to the entity this notification is about
    relatedEntityId: {
      type:    mongoose.Schema.Types.ObjectId,
      default: null,
    },
  },
  { timestamps: true }
);

// ── Index for fast per-user notification fetching ─────────────
notificationSchema.index({ recipientId: 1, read: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
