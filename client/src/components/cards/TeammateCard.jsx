// ============================================================
// TEAMMATE CARD — Dark-zinc pro-card design
// Sharp avatar, monospace match %, role chip, skill tags,
// sub-scores, Invite + Message actions
// ============================================================
import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Award, Briefcase, MessageSquare, UserPlus, ArrowRight } from 'lucide-react';
import { getInitials, getSkillLevelColor, getStatusColor } from '../../utils/helpers';
import MatchScoreBadge from './MatchScoreBadge';

export const TeammateCard = ({ user, matchData, onInvite, onMessage }) => {
  if (!user) return null;

  const {
    _id, name, avatarUrl, avatar, college, courseOrRole,
    location, bio, skills = [], preferredRoles = [],
    experienceLevel, experience, availability,
  } = user;

  const displayAvatar = avatarUrl || avatar;
  const displayLocation = location && typeof location === 'object'
    ? `${location.city || ''}${location.state ? `, ${location.state}` : ''}`
    : (typeof location === 'string' ? location : '');
  const exp = typeof experienceLevel === 'string' && experienceLevel.trim()
    ? experienceLevel
    : (typeof experience === 'string' && experience.trim()
        ? experience.charAt(0).toUpperCase() + experience.slice(1) : '');

  const roles = (() => {
    if (Array.isArray(preferredRoles)) return preferredRoles.filter(Boolean);
    if (typeof preferredRoles === 'string' && preferredRoles.trim())
      return preferredRoles.split(',').map((r) => r.trim()).filter(Boolean);
    if (typeof courseOrRole === 'string' && courseOrRole.trim()) return [courseOrRole.trim()];
    return [];
  })();

  const skillList = Array.isArray(skills)
    ? skills
    : (typeof skills === 'string' && skills.trim()
        ? skills.split(',').map((s) => s.trim()).filter(Boolean) : []);

  const displayAvail = typeof availability === 'string' && availability.trim()
    ? availability.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    : 'Available';

  const matchScore = matchData ? (matchData.matchPercentage ?? matchData.matchScore ?? 0) : null;

  return (
    <div className="pro-card tilt-card rounded-xl p-4 flex flex-col justify-between group" data-cursor="MATCH">
      <div>
        {/* ── Top Row ───────────────────────────────────────── */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3 min-w-0">
            {displayAvatar ? (
              <img
                src={displayAvatar}
                alt={name}
                className="w-11 h-11 rounded-lg object-cover border border-zinc-800 flex-shrink-0"
                loading="lazy"
              />
            ) : (
              <div className="w-11 h-11 rounded-lg bg-zinc-800 text-zinc-100 font-bold text-sm flex items-center justify-center flex-shrink-0 border border-zinc-700">
                {getInitials(name)}
              </div>
            )}
            <div className="min-w-0">
              <Link to={`/profile/${_id}`}>
                <h3 className="font-semibold text-zinc-100 text-sm truncate hover:text-orange-400 transition-colors">
                  {name}
                </h3>
              </Link>
              <p className="text-xs text-zinc-500 truncate">{courseOrRole || college || 'Developer'}</p>
              {displayLocation && (
                <p className="inline-flex items-center gap-1 text-[11px] text-zinc-600 mt-0.5">
                  <MapPin className="w-2.5 h-2.5" /> {displayLocation}
                </p>
              )}
            </div>
          </div>

          {/* Match score or availability */}
          {matchScore !== null ? (
            <div className="flex-shrink-0 text-right">
              <span className="font-mono text-lg font-bold text-orange-400">{matchScore}%</span>
              <span className="block text-[9px] font-mono text-zinc-600 uppercase">Match</span>
            </div>
          ) : (
            <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-zinc-800 text-zinc-400 whitespace-nowrap flex-shrink-0">
              {displayAvail}
            </span>
          )}
        </div>

        {/* Match breakdown badge */}
        {matchData && (
          <div className="mb-3">
            <MatchScoreBadge
              score={matchData.matchPercentage ?? matchData.matchScore ?? 0}
              breakdown={matchData.breakdown}
              explanation={matchData.explanation}
            />
          </div>
        )}

        {/* Bio */}
        {bio && (
          <p className="text-xs text-zinc-500 line-clamp-2 mb-3 leading-relaxed border-l-2 border-zinc-800 pl-2">
            {bio}
          </p>
        )}

        {/* Experience & Roles */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {exp && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono text-zinc-400 border border-zinc-800 bg-zinc-900">
              <Award className="w-2.5 h-2.5" /> {exp}
            </span>
          )}
          {roles.slice(0, 2).map((role, i) => (
            <span key={i} className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono text-orange-400 border border-orange-800/60 bg-orange-500/10">
              <Briefcase className="w-2.5 h-2.5" /> {role}
            </span>
          ))}
          {!matchScore && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono text-zinc-500 border border-zinc-800 bg-zinc-900">
              {displayAvail}
            </span>
          )}
        </div>

        {/* Skills */}
        <div className="mb-3">
          <span className="text-[9px] font-mono text-zinc-600 uppercase tracking-wider block mb-1.5">Tech Stack</span>
          <div className="flex flex-wrap gap-1">
            {skillList.slice(0, 5).map((skill, i) => {
              const skillName  = typeof skill === 'string' ? skill : (skill?.name || '');
              const skillLevel = typeof skill === 'string' ? 'Intermediate' : (skill?.level || 'Intermediate');
              return (
                <span key={i} className="px-1.5 py-0.5 rounded text-[10px] font-mono text-zinc-400 border border-zinc-800 bg-zinc-900" title={`${skillName} (${skillLevel})`}>
                  {skillName}
                </span>
              );
            })}
            {skillList.length > 5 && (
              <span className="text-[10px] font-mono text-zinc-600 self-center">+{skillList.length - 5}</span>
            )}
          </div>
        </div>
      </div>

      {/* ── Action Buttons ────────────────────────────────────── */}
      <div className="pt-3 border-t border-zinc-800/80 grid grid-cols-2 gap-2">
        <Link
          to={`/profile/${_id}`}
          className="text-center py-1.5 px-3 rounded-md text-xs font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 transition-colors"
          data-cursor="VIEW"
        >
          View Profile
        </Link>
        {onInvite ? (
          <button
            type="button"
            onClick={() => onInvite(user)}
            className="inline-flex items-center justify-center gap-1 py-1.5 px-3 rounded-md text-xs font-semibold text-zinc-950 bg-zinc-100 hover:bg-white transition-colors"
            data-cursor="INVITE"
          >
            <UserPlus className="w-3 h-3" /> Invite
          </button>
        ) : onMessage ? (
          <button
            type="button"
            onClick={() => onMessage(_id)}
            className="inline-flex items-center justify-center gap-1 py-1.5 px-3 rounded-md text-xs font-semibold text-zinc-950 bg-zinc-100 hover:bg-white transition-colors"
            data-cursor="CHAT"
          >
            <MessageSquare className="w-3 h-3" /> Message
          </button>
        ) : (
          <Link
            to={`/profile/${_id}`}
            className="inline-flex items-center justify-center gap-1 py-1.5 px-3 rounded-md text-xs font-semibold text-zinc-950 bg-zinc-100 hover:bg-white transition-colors"
            data-cursor="CONNECT"
          >
            Connect <ArrowRight className="w-3 h-3" />
          </Link>
        )}
      </div>
    </div>
  );
};

export default TeammateCard;
