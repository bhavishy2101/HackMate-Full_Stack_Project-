// ============================================================
// HACKATHON CARD - Dark-zinc pro-card design
// monospace mode badge, orange deadline, icon meta grid,
// domain tags, dual action bar
// ============================================================
import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, Users, Trophy, Globe, ArrowRight, Bookmark, Wifi } from 'lucide-react';
import { formatDate, optimizeCloudinaryUrl } from '../../utils/helpers';

const MODE_STYLES = {
  Offline: 'text-zinc-400 border-zinc-300',
  Online:  'text-zinc-950 border-zinc-300',
  Hybrid:  'text-zinc-950 border-zinc-300',
};

const STATUS_STYLES = {
  Upcoming:  'bg-zinc-100 text-zinc-800',
  Ongoing:   'bg-zinc-950/60 text-zinc-950',
  Completed: 'bg-zinc-100 text-zinc-500',
};

const isClosingSoon = (deadline) => {
  if (!deadline) return false;
  const diff = new Date(deadline) - Date.now();
  return diff > 0 && diff < 3 * 24 * 60 * 60 * 1000; // 3 days
};

export const HackathonCard = ({ hackathon, isInterested = false, onToggleInterest }) => {
  const {
    _id, title, organizer, college, bannerUrl, mode,
    startDate, registrationDeadline, eventStatus,
    teamSize, tags = [], prizePool, location,
  } = hackathon;

  const closingSoon = isClosingSoon(registrationDeadline);

  return (
    <div className="pro-card tilt-card rounded-xl overflow-hidden flex flex-col group" data-cursor="VIEW">
      {/* ── Banner ────────────────────────────────────────────── */}
      <div className="relative h-36 w-full bg-white overflow-hidden">
        {bannerUrl ? (
          <img
            src={optimizeCloudinaryUrl(bannerUrl, 600)}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-70"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-100 text-zinc-700">
            <Trophy className="w-7 h-7 mb-1.5" />
            <span className="font-mono text-xs text-zinc-500 line-clamp-1 px-4 text-center">{title}</span>
          </div>
        )}

        {/* Badges row */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono border bg-zinc-50 backdrop-blur ${MODE_STYLES[mode] || 'text-zinc-400 border-zinc-300'}`}>
            {mode === 'Online' ? <Wifi className="w-2.5 h-2.5" /> : <Globe className="w-2.5 h-2.5" />}
            {mode}
          </span>
          {hackathon.approvalStatus === 'Pending' ? (
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-zinc-100 text-zinc-800 border border-zinc-300">
              Pending Review
            </span>
          ) : (
            <span className={`px-2 py-0.5 rounded text-[10px] font-mono ${STATUS_STYLES[eventStatus] || 'bg-zinc-100 text-zinc-400'}`}>
              {eventStatus}
            </span>
          )}
        </div>

        {/* Bookmark */}
        {onToggleInterest && (
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); onToggleInterest(_id); }}
            className={`absolute top-2.5 right-2.5 p-1.5 rounded backdrop-blur transition-all border ${
              isInterested
                ? 'bg-zinc-100 border-zinc-300 text-zinc-950'
                : 'bg-zinc-50 border-zinc-300 text-zinc-500 hover:text-zinc-900'
            }`}
            title={isInterested ? 'Remove interest' : 'Mark interested'}
            data-cursor="SAVE"
          >
            <Bookmark className={`w-3.5 h-3.5 ${isInterested ? 'fill-current' : ''}`} />
          </button>
        )}
      </div>

      {/* ── Body ──────────────────────────────────────────────── */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <p className="text-[10px] font-mono text-zinc-500 mb-1 truncate">
            {college ? `${college} · ${organizer}` : organizer}
          </p>
          <Link to={`/hackathons/${_id}`}>
            <h3 className="text-sm font-semibold text-zinc-950 hover:text-zinc-700 transition-colors line-clamp-1 mb-3">
              {title}
            </h3>
          </Link>

          {/* Meta Grid */}
          <div className="space-y-1.5 text-xs text-zinc-500 mb-3">
            <div className="flex items-center gap-2">
              <Calendar className="w-3 h-3 text-zinc-600 flex-shrink-0" />
              <span className="text-zinc-400">{formatDate(startDate)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-3 h-3 flex-shrink-0" style={{ color: closingSoon ? '#09090B' : undefined }} />
              <span className={closingSoon ? 'text-zinc-950 font-semibold font-mono' : 'text-zinc-400'}>
                Deadline: {formatDate(registrationDeadline)}{closingSoon ? ' - Closing Soon' : ''}
              </span>
            </div>
            {location?.city && (
              <div className="flex items-center gap-2">
                <MapPin className="w-3 h-3 text-zinc-600 flex-shrink-0" />
                <span className="text-zinc-400 truncate">{location.city}, {location.state}</span>
              </div>
            )}
            <div className="flex items-center justify-between pt-0.5">
              <div className="flex items-center gap-1.5">
                <Users className="w-3 h-3 text-zinc-600" />
                <span className="text-zinc-400">{teamSize?.min || 1}–{teamSize?.max || 4} members</span>
              </div>
              {prizePool && prizePool !== 'TBA' && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono text-zinc-950 border border-zinc-300 bg-zinc-100">
                  <Trophy className="w-2.5 h-2.5" /> {prizePool}
                </span>
              )}
            </div>
          </div>

          {/* Domain tags */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3">
              {tags.slice(0, 3).map((tag, i) => (
                <span key={i} className="px-1.5 py-0.5 rounded text-[10px] font-mono text-zinc-500 border border-zinc-200 bg-white">
                  #{tag}
                </span>
              ))}
              {tags.length > 3 && <span className="text-[10px] font-mono text-zinc-600 self-center">+{tags.length - 3}</span>}
            </div>
          )}
        </div>

        {/* ── Action Bar ──────────────────────────────────────── */}
        <div className="pt-3 border-t border-zinc-200 flex gap-2">
          {onToggleInterest && (
            <button
              type="button"
              onClick={() => onToggleInterest(_id)}
              className={`flex-1 py-1.5 px-2 rounded-md text-xs font-medium border transition-colors ${
                isInterested
                  ? 'bg-zinc-100 border-zinc-300 text-zinc-950'
                  : 'bg-white border-zinc-300 text-zinc-400 hover:text-zinc-900'
              }`}
              data-cursor="SAVE"
            >
              {isInterested ? 'Interested' : 'Mark Interest'}
            </button>
          )}
          <Link
            to={`/hackathons/${_id}`}
            className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-3 rounded-md text-xs font-semibold text-zinc-950 bg-zinc-100 hover:bg-white transition-colors"
            data-cursor="VIEW"
          >
            Find Builders <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default HackathonCard;
