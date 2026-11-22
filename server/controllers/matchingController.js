// ============================================================
// MATCHING CONTROLLER
// Delegates to the Smart Matching Engine service.
// Returns scored candidates for a team, or scored teams for a user.
// ============================================================
const matchingService = require('../services/matchingService');
const AppError        = require('../utils/AppError');
const asyncHandler    = require('../utils/asyncHandler');

// ── GET /api/matching/users?teamId=xxx ────────────────────────
// Find best-matched candidates for a given team
const getMatchedUsers = asyncHandler(async (req, res, next) => {
  const { teamId } = req.query;
  if (!teamId) return next(new AppError('teamId query parameter is required.', 400));

  const results = await matchingService.getTopCandidatesForTeam(teamId, req.user.id);
  res.status(200).json({ success: true, data: { matches: results } });
});

// ── GET /api/matching/teams ────────────────────────────────────
// Find best-matched teams for the logged-in user
const getMatchedTeams = asyncHandler(async (req, res) => {
  const results = await matchingService.getTopTeamsForUser(req.user.id);
  res.status(200).json({ success: true, data: { matches: results } });
});

module.exports = { getMatchedUsers, getMatchedTeams };
