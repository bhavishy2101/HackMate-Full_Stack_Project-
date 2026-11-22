// ============================================================
// INVITATION CONTROLLER
// Team leaders invite candidates discovered via Smart Match.
// Opposite flow to applications: leader → candidate.
// ============================================================
const Invitation   = require('../models/Invitation');
const Team         = require('../models/Team');
const Notification = require('../models/Notification');
const AppError     = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// ── POST /api/invitations ─────────────────────────────────────
const sendInvitation = asyncHandler(async (req, res, next) => {
  const { receiverId, teamId, roleOffered, message } = req.body;

  const team = await Team.findById(teamId);
  if (!team) return next(new AppError('Team not found.', 404));

  if (team.leaderId.toString() !== req.user.id) {
    return next(new AppError('Only the team leader can send invitations.', 403));
  }

  const invitation = await Invitation.create({
    senderId: req.user.id,
    receiverId, teamId, roleOffered,
    message: message || `You have been invited to join team "${team.name}"!`,
  });

  // ── Notify receiver ───────────────────────────────────────
  const notification = await Notification.create({
    recipientId:     receiverId,
    type:            'INVITATION',
    message:         `${req.user.name} invited you to join team "${team.name}" as ${roleOffered || 'a team member'}.`,
    link:            `/teams/${teamId}`,
    relatedEntityId: invitation._id,
  });

  if (global.io) {
    global.io.to(`user:${receiverId}`).emit('new_notification', notification);
  }

  res.status(201).json({ success: true, message: 'Invitation sent!', data: { invitation } });
});

// ── GET /api/invitations/my ───────────────────────────────────
const getMyInvitations = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const [received, sent] = await Promise.all([
    Invitation.find({ receiverId: userId })
      .populate('senderId', 'name avatarUrl college')
      .populate('teamId',   'name hackathonId')
      .sort({ createdAt: -1 }),
    Invitation.find({ senderId: userId })
      .populate('receiverId', 'name avatarUrl')
      .populate('teamId',     'name')
      .sort({ createdAt: -1 }),
  ]);
  res.status(200).json({ success: true, data: { received, sent } });
});

// ── PATCH /api/invitations/:id ────────────────────────────────
const respondToInvitation = asyncHandler(async (req, res, next) => {
  const { status } = req.body; // 'Accepted' or 'Declined'

  if (!['Accepted', 'Declined'].includes(status)) {
    return next(new AppError("Status must be 'Accepted' or 'Declined'.", 400));
  }

  const invitation = await Invitation.findById(req.params.id).populate('teamId');
  if (!invitation) return next(new AppError('Invitation not found.', 404));

  if (invitation.receiverId.toString() !== req.user.id) {
    return next(new AppError('Not authorized to respond to this invitation.', 403));
  }

  invitation.status = status;
  await invitation.save();

  if (status === 'Accepted') {
    // Add member to team
    await Team.findByIdAndUpdate(invitation.teamId._id, {
      $addToSet: { memberIds: req.user.id },
    });
    // Check if team is now full
    const updatedTeam = await Team.findById(invitation.teamId._id);
    if (updatedTeam && updatedTeam.memberIds.length >= updatedTeam.maxSize) {
      updatedTeam.status = 'Full';
      await updatedTeam.save();
    }
  }

  res.status(200).json({ success: true, message: `Invitation ${status.toLowerCase()}.`, data: { invitation } });
});

module.exports = { sendInvitation, getMyInvitations, respondToInvitation };
