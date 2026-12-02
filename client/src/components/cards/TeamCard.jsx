// ============================================================
// TEAM CARD - Dark-zinc pro-card design
// Monospace hackathon eyebrow, capacity pill, member chips,
// open positions bordered box, full-width CTA
// ============================================================
import React from 'react';
import { Link } from 'react-router-dom';
import { Target, Users, ArrowRight, Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getInitials } from '../../utils/helpers';

export const TeamCard = ({ team, onApply }) => {
  const { user } = useAuth();
  const {
    _id, name, description, leaderId, hackathonId,
    memberIds = [], maxSize, requiredSkills = [],
    openPositions = [], status,
  } = team;

  const currentUserId = user?._id || user?.id;
  const leaderObjId = typeof leaderId === 'object' ? leaderId?._id : leaderId;
  const isMemberOrLeader = Boolean(
    currentUserId &&
    (leaderObjId === currentUserId ||
      memberIds.some((m) => (typeof m === 'object' ? m?._id : m) === currentUserId))
  );

  const currentCount = memberIds.length || 1;
  const isRecruiting = status === 'Recruiting';
  const isFull       = currentCount >= maxSize;
  const unfilledPositions = openPositions.filter((pos) => !pos.isFilled);
  const fillPct = Math.min((currentCount / maxSize) * 100, 100);

  return (
    <div className="pro-card tilt-card rounded-xl p-4 flex flex-col justify-between group" data-cursor="SQUADS">
      <div>
        {/* ── Header ────────────────────────────────────────── */}
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="min-w-0">
            {hackathonId && (
              <Link
                to={`/hackathons/${hackathonId._id || hackathonId}`}
                className="inline-flex items-center gap-1 text-[10px] font-mono text-zinc-950 hover:text-zinc-700 transition-colors mb-1"
              >
                <Target className="w-2.5 h-2.5 flex-shrink-0" />
                {hackathonId.title || 'Hackathon Event'}
              </Link>
            )}
            <Link to={`/teams/${_id}`}>
              <h3 className="font-semibold text-zinc-950 text-sm hover:text-zinc-700 transition-colors line-clamp-1">
                {name}
              </h3>
            </Link>
          </div>
          <span className={`flex-shrink-0 px-2 py-0.5 rounded text-[10px] font-mono border ${
            isFull
              ? 'bg-zinc-100 text-zinc-500 border-zinc-300'
              : isRecruiting
                ? 'bg-zinc-100 text-zinc-950 border-zinc-300'
                : 'bg-zinc-100 text-zinc-500 border-zinc-300'
          }`}>
            {status}
          </span>
        </div>

        {/* ── Leader ──────────────────────────────────────────── */}
        {leaderId && (
          <div className="flex items-center gap-2 mb-2.5 text-xs text-zinc-500">
            {typeof leaderId === 'object' && leaderId.avatarUrl ? (
              <img src={leaderId.avatarUrl} alt={leaderId.name || 'Leader'} className="w-4 h-4 rounded object-cover" loading="lazy" />
            ) : (
              <div className="w-4 h-4 rounded bg-zinc-100 text-zinc-400 text-[9px] font-bold flex items-center justify-center">
                {getInitials(typeof leaderId === 'object' ? leaderId.name : 'L')}
              </div>
            )}
            <span>Led by <strong className="text-zinc-700">{typeof leaderId === 'object' ? leaderId.name : 'Leader'}</strong></span>
          </div>
        )}

        {/* Description */}
        <p className="text-xs text-zinc-500 line-clamp-2 mb-3 leading-relaxed">{description}</p>

        {/* ── Capacity Bar ────────────────────────────────────── */}
        <div className="mb-3">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 mb-1">
            <div className="flex items-center gap-1">
              <Users className="w-2.5 h-2.5" /> Squad capacity
            </div>
            <span className={isFull ? 'text-zinc-950' : 'text-zinc-400'}>{currentCount} / {maxSize}</span>
          </div>
          <div className="w-full bg-zinc-100 rounded h-1 overflow-hidden">
            <div
              className={`h-full rounded transition-all ${isFull ? 'bg-zinc-950' : 'bg-zinc-950'}`}
              style={{ width: `${fillPct}%` }}
            />
          </div>
        </div>

        {/* ── Open Positions ──────────────────────────────────── */}
        {unfilledPositions.length > 0 && (
          <div className="mb-3 p-2.5 rounded-lg border border-zinc-200 bg-white">
            <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider block mb-1.5">
              Open Positions ({unfilledPositions.length})
            </span>
            <div className="flex flex-wrap gap-1.5">
              {unfilledPositions.map((pos, idx) => (
                <span key={idx} className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono text-zinc-950 border border-zinc-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-950" />
                  {pos.role}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Required Skills */}
        {requiredSkills.length > 0 && (
          <div className="mb-3">
            <span className="text-[9px] font-mono text-zinc-600 uppercase tracking-wider block mb-1">Required</span>
            <div className="flex flex-wrap gap-1">
              {requiredSkills.slice(0, 4).map((skill, idx) => (
                <span key={idx} className="px-1.5 py-0.5 rounded text-[10px] font-mono text-zinc-500 border border-zinc-200 bg-white">
                  {typeof skill === 'string' ? skill : skill.name}
                </span>
              ))}
              {requiredSkills.length > 4 && (
                <span className="text-[10px] font-mono text-zinc-600 self-center">+{requiredSkills.length - 4}</span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Actions ───────────────────────────────────────────── */}
      <div className="pt-3 border-t border-zinc-200">
        {isMemberOrLeader ? (
          <Link
            to={`/teams/${_id}`}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-4 rounded-md text-xs font-semibold text-white bg-indigo-700 hover:bg-indigo-800 transition-colors"
            data-cursor="VIEW"
          >
            View Team <ArrowRight className="w-3 h-3" />
          </Link>
        ) : isRecruiting && !isFull && user?.role !== 'admin' ? (
          <Link
            to={`/teams/${_id}`}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-4 rounded-md text-xs font-semibold text-zinc-950 bg-zinc-100 hover:bg-white transition-colors"
            data-cursor="APPLY"
          >
            Request to Join Squad <ArrowRight className="w-3 h-3" />
          </Link>
        ) : (
          <Link
            to={`/teams/${_id}`}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-4 rounded-md text-xs font-medium text-zinc-400 bg-white border border-zinc-200 hover:border-zinc-400 hover:text-zinc-900 transition-colors"
            data-cursor="VIEW"
          >
            View Team {isFull && <span className="font-mono text-[9px]">(Full)</span>}
          </Link>
        )}
      </div>
    </div>
  );
};

export default TeamCard;
