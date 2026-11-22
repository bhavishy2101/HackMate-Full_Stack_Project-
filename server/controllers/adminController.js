// ============================================================
// ADMIN CONTROLLER
// Analytics with MongoDB Aggregation Pipelines (Recharts data),
// hackathon moderation queue, and user/report management.
// All routes require protect + restrictTo('admin') middleware.
// ============================================================
const Hackathon = require('../models/Hackathon');
const User      = require('../models/User');
const Team      = require('../models/Team');
const TeamApplication = require('../models/TeamApplication');
const Report    = require('../models/Report');
const Notification = require('../models/Notification');
const AppError  = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// ── GET /api/admin/analytics ──────────────────────────────────
// Runs multiple MongoDB Aggregation Pipelines for the Recharts dashboard
const getAnalytics = asyncHandler(async (req, res) => {
  // Pipeline 1: Top in-demand vs available skills
  // "In-demand" = required by teams | "Available" = offered by users
  const [inDemandSkills, availableSkills] = await Promise.all([
    Team.aggregate([
      { $unwind: '$requiredSkills' },
      { $group:  { _id: '$requiredSkills', count: { $sum: 1 } } },
      { $sort:   { count: -1 } },
      { $limit:  8 },
      { $project: { skill: '$_id', demand: '$count', _id: 0 } },
    ]),
    User.aggregate([
      { $match: { role: 'participant' } },
      { $unwind: '$skills' },
      { $group:  { _id: '$skills.name', count: { $sum: 1 } } },
      { $sort:   { count: -1 } },
      { $limit:  8 },
      { $project: { skill: '$_id', available: '$count', _id: 0 } },
    ]),
  ]);

  // Pipeline 2: Hackathons by mode and moderation status
  const hackathonStats = await Hackathon.aggregate([
    {
      $group: {
        _id:             '$approvalStatus',
        total:           { $sum: 1 },
        online:          { $sum: { $cond: [{ $eq: ['$mode', 'Online'] },   1, 0] } },
        offline:         { $sum: { $cond: [{ $eq: ['$mode', 'Offline'] },  1, 0] } },
        hybrid:          { $sum: { $cond: [{ $eq: ['$mode', 'Hybrid'] },   1, 0] } },
      },
    },
    { $project: { status: '$_id', total: 1, online: 1, offline: 1, hybrid: 1, _id: 0 } },
  ]);

  // Pipeline 3: Team Recruitment Funnel
  const [teamCount, applicationCounts, memberCount] = await Promise.all([
    Team.countDocuments(),
    TeamApplication.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Team.aggregate([
      { $project: { memberCount: { $size: '$memberIds' } } },
      { $group:   { _id: null, total: { $sum: '$memberCount' } } },
    ]),
  ]);

  // Pipeline 4: Platform KPI summary
  const [userCount, hackathonCount, pendingReports] = await Promise.all([
    User.countDocuments({ role: 'participant' }),
    Hackathon.countDocuments({ approvalStatus: 'Approved' }),
    Report.countDocuments({ status: 'Pending' }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      kpis: {
        totalUsers:         userCount,
        totalHackathons:    hackathonCount,
        totalTeams:         teamCount,
        pendingReports,
      },
      skillsChart:        { inDemand: inDemandSkills, available: availableSkills },
      hackathonStats,
      recruitmentFunnel:  { applications: applicationCounts, totalMembers: memberCount[0]?.total || 0 },
    },
  });
});

// ── GET /api/admin/hackathons/pending ─────────────────────────
const getPendingHackathons = asyncHandler(async (req, res) => {
  const hackathons = await Hackathon.find({ approvalStatus: 'Pending' })
    .populate('submittedBy', 'name email college')
    .sort({ createdAt: 1 }); // Oldest first (FIFO moderation queue)

  res.status(200).json({ success: true, data: { hackathons } });
});

// ── PATCH /api/admin/hackathons/:id/moderate ──────────────────
const moderateHackathon = asyncHandler(async (req, res, next) => {
  const { status, rejectionReason } = req.body; // status: 'Approved' | 'Rejected'

  if (!['Approved', 'Rejected'].includes(status)) {
    return next(new AppError("Status must be 'Approved' or 'Rejected'.", 400));
  }

  const hackathon = await Hackathon.findByIdAndUpdate(
    req.params.id,
    { approvalStatus: status, rejectionReason: rejectionReason || '' },
    { new: true }
  );

  if (!hackathon) return next(new AppError('Hackathon not found.', 404));

  // ── Notify the submitter of the moderation decision ───────
  const notification = await Notification.create({
    recipientId:     hackathon.submittedBy,
    type:            'HACKATHON_MODERATION',
    message:         status === 'Approved'
      ? `Your hackathon "${hackathon.title}" has been approved and is now live!`
      : `Your hackathon "${hackathon.title}" was rejected. Reason: ${rejectionReason || 'Not specified'}`,
    link:            `/hackathons/${hackathon._id}`,
    relatedEntityId: hackathon._id,
  });

  if (global.io) {
    global.io.to(`user:${hackathon.submittedBy}`).emit('new_notification', notification);
  }

  res.status(200).json({
    success: true,
    message: `Hackathon ${status.toLowerCase()} successfully.`,
    data:    { hackathon },
  });
});

// ── GET /api/admin/users ──────────────────────────────────────
const getUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, q } = req.query;
  const query = q
    ? { $or: [{ name: { $regex: q, $options: 'i' } }, { email: { $regex: q, $options: 'i' } }] }
    : {};

  const pageNum  = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);

  const [users, total] = await Promise.all([
    User.find(query).select('-passwordHash').sort({ createdAt: -1 }).skip((pageNum-1)*limitNum).limit(limitNum),
    User.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: { users, pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) } },
  });
});

// ── GET /api/admin/reports ────────────────────────────────────
const getReports = asyncHandler(async (req, res) => {
  const reports = await Report.find({ status: 'Pending' })
    .populate('reporterId', 'name email')
    .sort({ createdAt: 1 });

  res.status(200).json({ success: true, data: { reports } });
});

// ── PATCH /api/admin/reports/:id ─────────────────────────────
const resolveReport = asyncHandler(async (req, res, next) => {
  const { status } = req.body; // 'Resolved' | 'Dismissed'

  const report = await Report.findByIdAndUpdate(
    req.params.id,
    { status, reviewedBy: req.user.id },
    { new: true }
  );
  if (!report) return next(new AppError('Report not found.', 404));

  res.status(200).json({ success: true, message: `Report ${status.toLowerCase()}.`, data: { report } });
});

module.exports = { getAnalytics, getPendingHackathons, moderateHackathon, getUsers, getReports, resolveReport };
