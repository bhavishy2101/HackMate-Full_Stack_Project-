// ============================================================
// APPLICATION CONTROLLER
// Apply to a team, list own applications, accept/reject applications.
// On accept: adds member to team, adds to team conversation,
//            auto-marks team Full if maxSize is reached,
//            and emits live Socket.IO notification.
// ============================================================
const TeamApplication = require('../models/TeamApplication');
const Team            = require('../models/Team');
const Conversation    = require('../models/Conversation');
const Notification    = require('../models/Notification');
const AppError        = require('../utils/AppError');
const asyncHandler    = require('../utils/asyncHandler');

// ── POST /api/teams/:id/apply ─────────────────────────────────
const applyToTeam = asyncHandler(async (req, res, next) => {
  const teamId    = req.params.id;
  const applicantId = req.user.id;
  const { positionApplied, message } = req.body;

  if (req.user.role === 'admin') {
    return next(new AppError('Admin accounts cannot apply to join teams.', 403));
  }

  const team = await Team.findById(teamId);
  if (!team) return next(new AppError('Team not found.', 404));

  // Block: team is not recruiting
  if (team.status !== 'Recruiting') {
    return next(new AppError('This team is no longer accepting applications.', 400));
  }
  // Block: applicant is already a member
  if (team.memberIds.some((id) => id.toString() === applicantId)) {
    return next(new AppError('You are already a member of this team.', 400));
  }
  // Block: applicant is the leader
  if (team.leaderId.toString() === applicantId) {
    return next(new AppError('You cannot apply to your own team.', 400));
  }

  // Create application (unique index prevents duplicates)
  const application = await TeamApplication.create({
    teamId, applicantId, positionApplied, message,
  });

  // ── Notify the team leader via DB + live Socket.IO push ──
  const notification = await Notification.create({
    recipientId:     team.leaderId,
    type:            'NEW_APPLICATION',
    message:         `${req.user.name} applied for the '${positionApplied}' position on your team "${team.name}".`,
    link:            `/teams/${teamId}`,
    relatedEntityId: application._id,
  });

  // Push live notification if leader is currently online
  if (global.io) {
    global.io.to(`user:${team.leaderId}`).emit('new_notification', notification);
  }

  res.status(201).json({ success: true, message: 'Application submitted!', data: { application } });
});

// ── GET /api/applications/my ──────────────────────────────────
// Returns both: applications I sent AND applications for teams I lead
const getMyApplications = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  // Find teams where this user is the leader
  const myTeams = await Team.find({ leaderId: userId }).select('_id');
  const myTeamIds = myTeams.map((t) => t._id);

  const [sentApplications, receivedApplications] = await Promise.all([
    // Applications I submitted
    TeamApplication.find({ applicantId: userId })
      .populate('teamId', 'name hackathonId status')
      .sort({ createdAt: -1 }),
    // Applications to my teams
    TeamApplication.find({ teamId: { $in: myTeamIds } })
      .populate('applicantId', 'name avatarUrl college skills preferredRoles experienceLevel')
      .populate('teamId',      'name')
      .sort({ createdAt: -1 }),
  ]);

  res.status(200).json({
    success: true,
    data:    { sentApplications, receivedApplications },
  });
});

// ── PATCH /api/applications/:id ───────────────────────────────
// Team leader accepts or rejects an application
const updateApplicationStatus = asyncHandler(async (req, res, next) => {
  const { status } = req.body; // 'Accepted' or 'Rejected'

  if (!['Accepted', 'Rejected'].includes(status)) {
    return next(new AppError("Status must be 'Accepted' or 'Rejected'.", 400));
  }

  const application = await TeamApplication.findById(req.params.id).populate('teamId');
  if (!application) return next(new AppError('Application not found.', 404));

  // Only the team leader can accept/reject
  if (application.teamId.leaderId.toString() !== req.user.id) {
    return next(new AppError('Only the team leader can review applications.', 403));
  }
  if (application.status !== 'Pending') {
    return next(new AppError('This application has already been reviewed.', 400));
  }

  application.status = status;
  await application.save();

  if (status === 'Accepted') {
    const team = await Team.findById(application.teamId._id);

    // Add the new member to the team
    if (!team.memberIds.some((id) => id.toString() === application.applicantId.toString())) {
      team.memberIds.push(application.applicantId);
    }

    // Auto-mark team as Full if maxSize is reached
    if (team.memberIds.length >= team.maxSize) {
      team.status = 'Full';
    }
    await team.save();

    // Add new member to the team's group conversation
    await Conversation.findOneAndUpdate(
      { teamId: team._id, isTeamChat: true },
      { $addToSet: { participantIds: application.applicantId } }
    );
  }

  // ── Notify the applicant of the decision ─────────────────
  const notification = await Notification.create({
    recipientId:     application.applicantId,
    type:            'APPLICATION_STATUS',
    message:         status === 'Accepted'
      ? `Congratulations! Your application to "${application.teamId.name}" was accepted!`
      : `Your application to "${application.teamId.name}" was not accepted this time.`,
    link:            `/teams/${application.teamId._id}`,
    relatedEntityId: application._id,
  });

  if (global.io) {
    global.io.to(`user:${application.applicantId}`).emit('new_notification', notification);
  }

  res.status(200).json({
    success: true,
    message: `Application ${status.toLowerCase()}.`,
    data:    { application },
  });
});

module.exports = { applyToTeam, getMyApplications, updateApplicationStatus };
