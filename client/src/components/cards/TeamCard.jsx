// ============================================================
// TEAM CARD COMPONENT
// Displays a recruiting team on the Recruitment Board & Hackathon Details.
// Features:
// - Team name and linked hackathon title
// - Leader info (avatar + name)
// - Member capacity progress indicator (current / max)
// - Required skills list
// - Open position slots with role badges
// - Status badge ('Recruiting', 'Full', 'Closed')
// - "View Team" / "Apply to Role" button
// - Clean edges, subtle border radius, Lucide icons, zero emojis
// ============================================================
import React from 'react';
import { Link } from 'react-router-dom';
import { Target, Users, ArrowRight } from 'lucide-react';
import { getInitials, getStatusColor } from '../../utils/helpers';

export const TeamCard = ({ team, onApply }) => {
  const {
    _id,
    name,
    description,
    leaderId,
    hackathonId,
    memberIds = [],
    maxSize,
    requiredSkills = [],
    openPositions = [],
    status,
  } = team;

  const currentMembersCount = memberIds.length || 1;
  const isRecruiting = status === 'Recruiting';
  const unfilledPositions = openPositions.filter((pos) => !pos.isFilled);

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm hover:border-slate-300 transition-all flex flex-col justify-between group">
      <div>
        {/* ── Top Header: Name & Status ───────────────────────── */}
        <div className="flex items-start justify-between gap-3 mb-2">
          <div>
            <Link to={`/teams/${_id}`}>
              <h3 className="font-bold text-slate-900 text-base hover:text-indigo-600 transition-colors line-clamp-1">
                {name}
              </h3>
            </Link>
            {hackathonId && (
              <Link
                to={`/hackathons/${hackathonId._id || hackathonId}`}
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline line-clamp-1 mt-0.5"
              >
                <Target className="w-3 h-3 flex-shrink-0" />
                <span>{hackathonId.title || 'Hackathon Event'}</span>
              </Link>
            )}
          </div>
          <span
            className={`px-2 py-0.5 rounded text-xs font-semibold whitespace-nowrap ${getStatusColor(
              status
            )}`}
          >
            {status}
          </span>
        </div>

        {/* ── Leader Info ─────────────────────────────────────── */}
        {leaderId && (
          <div className="flex items-center gap-2 mb-3 text-xs text-slate-500">
            {typeof leaderId === 'object' && leaderId.avatarUrl ? (
              <img
                src={leaderId.avatarUrl}
                alt={leaderId.name || 'Leader'}
                className="w-5 h-5 rounded object-cover"
                loading="lazy"
              />
            ) : (
              <div className="w-5 h-5 rounded bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center">
                {getInitials(typeof leaderId === 'object' ? leaderId.name : 'Leader')}
              </div>
            )}
            <span>Led by <strong className="text-slate-700">{typeof leaderId === 'object' ? leaderId.name : 'Leader'}</strong></span>
          </div>
        )}

        {/* ── Pitch / Description ─────────────────────────────── */}
        <p className="text-xs text-slate-600 line-clamp-2 mb-4 leading-relaxed">
          {description}
        </p>

        {/* ── Team Capacity Bar ───────────────────────────────── */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-semibold text-slate-700">Roster Capacity</span>
            <span className="text-slate-500 font-medium">
              {currentMembersCount} / {maxSize} members
            </span>
          </div>
          <div className="w-full bg-slate-100 rounded h-2 overflow-hidden">
            <div
              className={`h-full rounded transition-all ${
                currentMembersCount >= maxSize ? 'bg-amber-500' : 'bg-indigo-600'
              }`}
              style={{ width: `${Math.min((currentMembersCount / maxSize) * 100, 100)}%` }}
            ></div>
          </div>
        </div>

        {/* ── Open Positions Slots ────────────────────────────── */}
        {unfilledPositions.length > 0 && (
          <div className="mb-4">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1.5">
              Open Positions ({unfilledPositions.length})
            </span>
            <div className="flex flex-wrap gap-1.5">
              {unfilledPositions.map((pos, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  {pos.role}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* ── Required Skills ─────────────────────────────────── */}
        {requiredSkills.length > 0 && (
          <div className="mb-4">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1.5">
              Required Skills
            </span>
            <div className="flex flex-wrap gap-1">
              {requiredSkills.slice(0, 4).map((skill, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200"
                >
                  {typeof skill === 'string' ? skill : skill.name}
                </span>
              ))}
              {requiredSkills.length > 4 && (
                <span className="text-[11px] text-slate-400 self-center">
                  +{requiredSkills.length - 4}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Actions ─────────────────────────────────────────── */}
      <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
        <Link
          to={`/teams/${_id}`}
          className="flex-1 text-center py-2 px-3 rounded-md text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
        >
          View Team
        </Link>
        {isRecruiting && (
          <Link
            to={`/teams/${_id}`}
            className="flex-1 inline-flex items-center justify-center gap-1 py-2 px-3 rounded-md text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-colors"
          >
            Apply Now
            <ArrowRight className="w-3 h-3" />
          </Link>
        )}
      </div>
    </div>
  );
};

export default TeamCard;
