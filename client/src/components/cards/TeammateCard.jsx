// ============================================================
// TEAMMATE CARD COMPONENT
// Displays a candidate participant for team discovery & matching.
// Features:
// - Avatar with initials fallback and status ring
// - Name, college, course/role, location
// - Experience level and availability status pill
// - Skills list with proficiency color indicators
// - Preferred roles tags
// - Smart Match compatibility badge (if matchData prop provided)
// - "View Profile", "Invite to Team", "Message" action buttons
// - Clean edges, subtle border radius, Lucide icons, zero emojis
// ============================================================
import React from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Award,
  Briefcase,
  MessageSquare,
  UserPlus,
  ArrowRight,
} from 'lucide-react';
import { getInitials, getSkillLevelColor, getStatusColor } from '../../utils/helpers';
import MatchScoreBadge from './MatchScoreBadge';

export const TeammateCard = ({
  user,
  matchData,
  onInvite,
  onMessage,
}) => {
  if (!user) return null;

  const {
    _id,
    name,
    avatarUrl,
    avatar,
    college,
    courseOrRole,
    location,
    bio,
    skills = [],
    preferredRoles = [],
    experienceLevel,
    experience,
    availability,
  } = user;

  const displayAvatar = avatarUrl || avatar;
  const displayLocation = location && typeof location === 'object'
    ? `${location.city || ''}${location.state ? `, ${location.state}` : ''}`
    : (typeof location === 'string' ? location : '');
  const exp = typeof experienceLevel === 'string' && experienceLevel.trim()
    ? experienceLevel
    : (typeof experience === 'string' && experience.trim()
        ? experience.charAt(0).toUpperCase() + experience.slice(1)
        : '');
  
  // Normalize roles to always be an Array of strings
  const roles = (() => {
    if (Array.isArray(preferredRoles)) {
      return preferredRoles.filter(Boolean);
    }
    if (typeof preferredRoles === 'string' && preferredRoles.trim()) {
      return preferredRoles.split(',').map((r) => r.trim()).filter(Boolean);
    }
    if (typeof courseOrRole === 'string' && courseOrRole.trim()) {
      return [courseOrRole.trim()];
    }
    return [];
  })();

  // Normalize skills to always be an Array
  const skillList = Array.isArray(skills)
    ? skills
    : (typeof skills === 'string' && skills.trim()
        ? skills.split(',').map((s) => s.trim()).filter(Boolean)
        : []);

  const displayAvail = typeof availability === 'string' && availability.trim()
    ? availability.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    : 'Available';

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm hover:border-slate-300 transition-all flex flex-col justify-between group">
      <div>
        {/* ── Top Row: Avatar & Status ───────────────────────── */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3 min-w-0">
            {displayAvatar ? (
              <img
                src={displayAvatar}
                alt={name}
                className="w-12 h-12 rounded-lg object-cover border border-slate-200 flex-shrink-0"
                loading="lazy"
              />
            ) : (
              <div className="w-12 h-12 rounded-lg bg-indigo-600 text-white font-bold text-sm flex items-center justify-center flex-shrink-0 shadow-sm">
                {getInitials(name)}
              </div>
            )}
            <div className="min-w-0">
              <Link to={`/profile/${_id}`}>
                <h3 className="font-bold text-slate-900 text-sm truncate hover:text-indigo-600 transition-colors">
                  {name}
                </h3>
              </Link>
              <p className="text-xs text-slate-500 truncate">
                {courseOrRole || college || 'Student Developer'}
              </p>
              {displayLocation && (
                <p className="inline-flex items-center gap-1 text-[11px] text-slate-400 truncate mt-0.5">
                  <MapPin className="w-3 h-3 text-slate-400" />
                  <span>{displayLocation}</span>
                </p>
              )}
            </div>
          </div>

          {/* Availability Pill */}
          <span
            className={`px-2 py-0.5 rounded text-[10px] font-semibold whitespace-nowrap ${getStatusColor(
              availability
            )}`}
          >
            {displayAvail}
          </span>
        </div>

        {/* ── Smart Match Score Badge (if present) ───────────── */}
        {matchData && (
          <div className="mb-3">
            <MatchScoreBadge
              score={matchData.matchPercentage ?? matchData.matchScore ?? 0}
              breakdown={matchData.breakdown}
              explanation={matchData.explanation}
            />
          </div>
        )}

        {/* ── Bio Snippet ────────────────────────────────────── */}
        {bio && (
          <p className="text-xs text-slate-600 line-clamp-2 mb-3 italic">
            "{bio}"
          </p>
        )}

        {/* ── Experience Level & Roles ────────────────────────── */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {exp && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
              <Award className="w-3 h-3 text-slate-500" />
              {exp}
            </span>
          )}
          {roles.slice(0, 2).map((role, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-100"
            >
              <Briefcase className="w-3 h-3 text-indigo-500" />
              {role}
            </span>
          ))}
        </div>

        {/* ── Skills & Proficiency Tags ───────────────────────── */}
        <div className="mb-4">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1">
            Top Skills
          </span>
          <div className="flex flex-wrap gap-1.5">
            {skillList.slice(0, 4).map((skill, i) => {
              const skillName = typeof skill === 'string' ? skill : (skill?.name || '');
              const skillLevel = typeof skill === 'string' ? 'Intermediate' : (skill?.level || 'Intermediate');
              return (
                <span
                  key={i}
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold ${getSkillLevelColor(
                    skillLevel
                  )}`}
                  title={`${skillName} (${skillLevel})`}
                >
                  {skillName}
                </span>
              );
            })}
            {skillList.length > 4 && (
              <span className="text-[11px] text-slate-400 self-center">
                +{skillList.length - 4}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ── Action Buttons ──────────────────────────────────── */}
      <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2">
        <Link
          to={`/profile/${_id}`}
          className="text-center py-2 px-3 rounded-md text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
        >
          View Profile
        </Link>
        {onInvite ? (
          <button
            type="button"
            onClick={() => onInvite(user)}
            className="inline-flex items-center justify-center gap-1 py-2 px-3 rounded-md text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-colors"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Invite
          </button>
        ) : onMessage ? (
          <button
            type="button"
            onClick={() => onMessage(_id)}
            className="inline-flex items-center justify-center gap-1 py-2 px-3 rounded-md text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-colors"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Message
          </button>
        ) : (
          <Link
            to={`/profile/${_id}`}
            className="inline-flex items-center justify-center gap-1 py-2 px-3 rounded-md text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-colors"
          >
            Connect
            <ArrowRight className="w-3 h-3" />
          </Link>
        )}
      </div>
    </div>
  );
};

export default TeammateCard;
