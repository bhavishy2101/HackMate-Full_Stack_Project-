// ============================================================
// TEAM CONTROLLER
// Handles: recruitment board listing, team CRUD, auto-creates
//          a Conversation room when a new team is created.
// ============================================================
const Team         = require('../models/Team');
const Conversation = require('../models/Conversation');
const AppError     = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const getTeams = asyncHandler(async (req, res) => {
  const { hackathonId, skill, role, status = 'Recruiting', page = 1, limit = 9 } = req.query;
  const query = {};
  if (hackathonId)  query.hackathonId     = hackathonId;
  if (skill)        query.requiredSkills  = { $regex: skill, $options: 'i' };
  if (role)         query['openPositions.role'] = { $regex: role, $options: 'i' };
  if (status)       query.status          = status;

  const pageNum  = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const skip     = (pageNum - 1) * limitNum;

  const [teams, total] = await Promise.all([
    Team.find(query)
      .populate('leaderId',    'name avatarUrl college')
      .populate('hackathonId', 'title mode startDate registrationDeadline')
      .populate('memberIds',   'name avatarUrl skills preferredRoles')
      .sort({ createdAt: -1 })
      .skip(skip).limit(limitNum),
    Team.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: { teams, pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) } },
  });
});

const getTeamById = asyncHandler(async (req, res, next) => {
  const team = await Team.findById(req.params.id)
    .populate('leaderId',    'name avatarUrl college bio skills preferredRoles')
    .populate('hackathonId', 'title mode startDate endDate registrationDeadline prizePool')
    .populate('memberIds',   'name avatarUrl skills preferredRoles experienceLevel');

  if (!team) return next(new AppError('Team not found.', 404));
  res.status(200).json({ success: true, data: { team } });
});

// ── POST /api/teams ───────────────────────────────────────────
// Creates a team and automatically creates a team conversation room
const createTeam = asyncHandler(async (req, res, next) => {
  if (req.user.role === 'admin') {
    return next(new AppError('Admin accounts cannot create teams.', 403));
  }
  const { name, description, hackathonId, requiredSkills, openPositions, minSize, maxSize } = req.body;

  const team = await Team.create({
    name, description, hackathonId,
    requiredSkills: typeof requiredSkills === 'string' ? JSON.parse(requiredSkills) : requiredSkills,
    openPositions:  typeof openPositions  === 'string' ? JSON.parse(openPositions)  : openPositions,
    minSize, maxSize,
    leaderId:  req.user.id,
    memberIds: [req.user.id], // Leader is the first member
  });

  // ── Auto-create team group chat conversation ─────────────
  await Conversation.create({
    participantIds: [req.user.id],
    teamId:         team._id,
    isTeamChat:     true,
    lastMessage:    `${req.user.name} created the team chat.`,
    lastMessageAt:  new Date(),
  });

  res.status(201).json({ success: true, message: 'Team created!', data: { team } });
});

const updateTeam = asyncHandler(async (req, res, next) => {
  const team = await Team.findById(req.params.id);
  if (!team) return next(new AppError('Team not found.', 404));
  if (team.leaderId.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('Only the team leader can update this team.', 403));
  }

  const updateData = { ...req.body };
  if (typeof updateData.requiredSkills === 'string') updateData.requiredSkills = JSON.parse(updateData.requiredSkills);
  if (typeof updateData.openPositions  === 'string') updateData.openPositions  = JSON.parse(updateData.openPositions);

  const updated = await Team.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
  res.status(200).json({ success: true, message: 'Team updated.', data: { team: updated } });
});

const deleteTeam = asyncHandler(async (req, res, next) => {
  const team = await Team.findById(req.params.id);
  if (!team) return next(new AppError('Team not found.', 404));
  if (team.leaderId.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('Only the team leader can delete this team.', 403));
  }
  await Team.findByIdAndDelete(req.params.id);
  res.status(200).json({ success: true, message: 'Team deleted.' });
});

module.exports = { getTeams, getTeamById, createTeam, updateTeam, deleteTeam };
