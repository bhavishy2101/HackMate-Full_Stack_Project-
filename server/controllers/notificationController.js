// ============================================================
// NOTIFICATION CONTROLLER
// REST endpoints for notification feed and mark-as-read.
// Real-time push is handled by Socket.IO from other controllers.
// ============================================================
const Notification = require('../models/Notification');
const asyncHandler = require('../utils/asyncHandler');

// ── GET /api/notifications ────────────────────────────────────
const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ recipientId: req.user.id })
    .sort({ createdAt: -1 })
    .limit(50);

  const unreadCount = await Notification.countDocuments({
    recipientId: req.user.id,
    read:        false,
  });

  res.status(200).json({ success: true, data: { notifications, unreadCount } });
});

// ── PATCH /api/notifications/read-all ────────────────────────
const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { recipientId: req.user.id, read: false },
    { $set: { read: true } }
  );
  res.status(200).json({ success: true, message: 'All notifications marked as read.' });
});

module.exports = { getNotifications, markAllRead };
