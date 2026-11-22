// ============================================================
// SMART MATCHING ENGINE
// Computes a normalized compatibility score (0–100%) for
// candidate-team pairing using the weighted formula:
//   Score = 0.40*S + 0.25*H + 0.15*R + 0.10*L + 0.10*A
//
// S = Skill Complementarity (40%)
// H = Hackathon Interest    (25%)
// R = Role Compatibility    (15%)
// L = Location/Mode Match   (10%)
// A = Availability          (10%)
// ============================================================
const User      = require('../models/User');
const Team      = require('../models/Team');
const Hackathon = require('../models/Hackathon');

/**
 * computeScore - Calculates match percentage between a candidate and a team.
 * Returns the score plus an explanation array for UI display.
 *
 * @param {object} candidate - Populated User document
 * @param {object} team      - Populated Team document with hackathon
 * @param {object} hackathon - Populated Hackathon document for the team
 * @returns {{ matchPercentage, breakdown, explanation }}
 */
const computeScore = (candidate, team, hackathon) => {
  const explanation = [];

  // ── S: SKILL COMPLEMENTARITY (weight 0.40) ────────────────
  // Find skills the team needs but current members don't have
  const memberSkillNames = new Set(
    (team.memberIds || []).flatMap((m) => (m.skills || []).map((s) => s.name.toLowerCase()))
  );
  const missingSkills = (team.requiredSkills || []).filter(
    (skill) => !memberSkillNames.has(skill.toLowerCase())
  );

  let skillScore = 0;
  if (missingSkills.length > 0) {
    const candidateSkillMap = new Map(
      (candidate.skills || []).map((s) => [s.name.toLowerCase(), s.level])
    );
    let coveredWeight = 0;
    const coveredNames = [];

    missingSkills.forEach((skill) => {
      const level = candidateSkillMap.get(skill.toLowerCase());
      if (level) {
        // Advanced skills worth 1.2x, others worth 1.0x
        coveredWeight += level === 'Advanced' ? 1.2 : 1.0;
        coveredNames.push(`${skill}${level === 'Advanced' ? ' (Advanced)' : ''}`);
      }
    });

    skillScore = Math.min(coveredWeight / missingSkills.length, 1.0);
    if (coveredNames.length > 0) {
      explanation.push(`Fills missing skills: ${coveredNames.join(', ')}`);
    }
  } else {
    skillScore = 0.5; // No missing skills = neutral score
  }

  // ── H: HACKATHON INTEREST (weight 0.25) ───────────────────
  let hackathonScore = 0;
  const isExplicitlyInterested = (candidate.interestedHackathons || []).some(
    (id) => id.toString() === hackathon._id.toString()
  );
  if (isExplicitlyInterested) {
    hackathonScore = 1.0;
    explanation.push(`Interested in "${hackathon.title}"`);
  } else if (hackathon.eventStatus === 'Upcoming') {
    hackathonScore = 0.4; // Partial credit for upcoming events
  }

  // ── R: ROLE COMPATIBILITY (weight 0.15) ───────────────────
  let roleScore = 0;
  const unfilledPositionRoles = (team.openPositions || [])
    .filter((pos) => !pos.isFilled)
    .map((pos) => pos.role?.toLowerCase());

  const candidateRoles = (candidate.preferredRoles || []).map((r) => r.toLowerCase());
  const matchedRoles   = candidateRoles.filter((r) => unfilledPositionRoles.includes(r));

  if (matchedRoles.length > 0) {
    roleScore = 1.0;
    explanation.push(`Matches open role: ${matchedRoles[0]}`);
  }

  // ── L: LOCATION/MODE (weight 0.10) ────────────────────────
  let locationScore = 0;
  if (hackathon.mode === 'Online') {
    locationScore = 1.0; // Online hackathons are location-agnostic
  } else {
    const candidateCity  = (candidate.location?.city  || '').toLowerCase();
    const candidateState = (candidate.location?.state || '').toLowerCase();
    const hackCity       = (hackathon.location?.city  || '').toLowerCase();
    const hackState      = (hackathon.location?.state || '').toLowerCase();

    if ((candidateCity && candidateCity === hackCity) ||
        (candidateState && candidateState === hackState)) {
      locationScore = 1.0;
      explanation.push(`Local: ${candidate.location?.city || candidate.location?.state}`);
    }
  }

  // ── A: AVAILABILITY (weight 0.10) ─────────────────────────
  let availabilityScore = 0;
  if (candidate.availability === 'Available' && candidate.lookingForTeam) {
    availabilityScore = 1.0;
    explanation.push('Available and looking for a team');
  }

  // ── FINAL WEIGHTED SCORE ───────────────────────────────────
  const rawScore = (
    0.40 * skillScore +
    0.25 * hackathonScore +
    0.15 * roleScore +
    0.10 * locationScore +
    0.10 * availabilityScore
  );

  const matchPercentage = Math.round(rawScore * 100);

  return {
    matchPercentage,
    breakdown: {
      skillScore:        Math.round(skillScore        * 100),
      hackathonScore:    Math.round(hackathonScore    * 100),
      roleScore:         Math.round(roleScore         * 100),
      locationScore:     Math.round(locationScore     * 100),
      availabilityScore: Math.round(availabilityScore * 100),
    },
    explanation,
  };
};

/**
 * getTopCandidatesForTeam
 * Returns the top 10 candidate users sorted by match % for a given teamId.
 */
const getTopCandidatesForTeam = async (teamId, requestingUserId) => {
  const team = await Team.findById(teamId)
    .populate('memberIds', 'skills preferredRoles availability')
    .populate('hackathonId');

  if (!team) throw new Error('Team not found');

  const hackathon = team.hackathonId;

  // Fetch all available participants (excluding current team members)
  const candidates = await User.find({
    role:          'participant',
    _id:           { $nin: [...team.memberIds.map((m) => m._id), requestingUserId] },
    availability:  { $ne: 'In a Team' },
    lookingForTeam: true,
  }).select('name avatarUrl college skills preferredRoles experienceLevel availability lookingForTeam location interestedHackathons bio links');

  // Score each candidate
  const scored = candidates.map((candidate) => ({
    user: candidate,
    ...computeScore(candidate, team, hackathon),
  }));

  // Sort by score descending, return top 10
  return scored
    .sort((a, b) => b.matchPercentage - a.matchPercentage)
    .slice(0, 10);
};

/**
 * getTopTeamsForUser
 * Returns the top 8 open teams sorted by match % for the logged-in user.
 */
const getTopTeamsForUser = async (userId) => {
  const user = await User.findById(userId).select(
    'skills preferredRoles availability lookingForTeam location interestedHackathons'
  );

  if (!user) throw new Error('User not found');

  // Find all actively recruiting teams the user hasn't joined
  const teams = await Team.find({
    status:    'Recruiting',
    memberIds: { $nin: [userId] },
    leaderId:  { $ne: userId },
  })
    .populate('memberIds', 'skills preferredRoles availability')
    .populate('hackathonId')
    .limit(50); // Pre-filter to 50 for performance

  const hackathonCache = new Map();

  const scored = await Promise.all(
    teams.map(async (team) => {
      let hackathon = hackathonCache.get(team.hackathonId?._id?.toString());
      if (!hackathon) {
        hackathon = team.hackathonId;
        hackathonCache.set(team.hackathonId?._id?.toString(), hackathon);
      }
      if (!hackathon) return null;

      // Temporarily treat the user as a "candidate" for scoring purposes
      return {
        team: await Team.findById(team._id)
          .populate('leaderId',    'name avatarUrl')
          .populate('hackathonId', 'title mode startDate registrationDeadline')
          .populate('memberIds',   'name avatarUrl'),
        ...computeScore(user, team, hackathon),
      };
    })
  );

  return scored
    .filter(Boolean)
    .sort((a, b) => b.matchPercentage - a.matchPercentage)
    .slice(0, 8);
};

module.exports = { getTopCandidatesForTeam, getTopTeamsForUser };
