// ============================================================
// HACKATHON CARD COMPONENT
// Displays approved hackathon details in cards grid.
// Features:
// - Banner image with fallback graphic
// - Mode (Online, Offline, Hybrid) and Status (Upcoming, Ongoing) badges
// - Dates, venue/city, team size limit, prize pool
// - Bookmark / "Interested" toggle button
// - "View Details" navigation button
// - Clean edges, subtle border radius, Lucide icons, zero emojis
// ============================================================
import React from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  Trophy,
  Globe,
  ArrowRight,
  Bookmark,
} from 'lucide-react';
import { formatDate, getStatusColor, optimizeCloudinaryUrl } from '../../utils/helpers';

export const HackathonCard = ({
  hackathon,
  isInterested = false,
  onToggleInterest,
}) => {
  const {
    _id,
    title,
    organizer,
    college,
    bannerUrl,
    mode,
    startDate,
    registrationDeadline,
    eventStatus,
    teamSize,
    tags = [],
    prizePool,
    location,
  } = hackathon;

  return (
    <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-sm hover:border-slate-300 transition-all flex flex-col group">
      {/* ── Banner Image / Graphic ───────────────────────────── */}
      <div className="relative h-44 w-full bg-slate-900 overflow-hidden">
        {bannerUrl ? (
          <img
            src={optimizeCloudinaryUrl(bannerUrl, 600)}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white bg-slate-800">
            <Trophy className="w-8 h-8 text-indigo-400 mb-2" />
            <span className="font-bold text-base text-slate-100 line-clamp-1">{title}</span>
          </div>
        )}

        {/* Mode & Status Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold bg-slate-900/80 text-white backdrop-blur border border-slate-700">
            <Globe className="w-3 h-3" />
            {mode}
          </span>
          {hackathon.approvalStatus === 'Pending' ? (
            <span className="px-2.5 py-1 rounded text-xs font-semibold bg-amber-500 text-white shadow-sm">
              Pending Approval
            </span>
          ) : (
            <span className={`px-2.5 py-1 rounded text-xs font-semibold ${getStatusColor(eventStatus)} shadow-sm`}>
              {eventStatus}
            </span>
          )}
        </div>

        {/* Interest Bookmark Button */}
        {onToggleInterest && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onToggleInterest(_id);
            }}
            className={`absolute top-3 right-3 p-1.5 rounded backdrop-blur transition-all ${
              isInterested
                ? 'bg-amber-400 text-amber-950 shadow-sm'
                : 'bg-slate-900/70 text-white hover:bg-slate-900'
            }`}
            title={isInterested ? 'Remove from interested' : 'Mark as interested'}
          >
            <Bookmark className={`w-4 h-4 ${isInterested ? 'fill-current' : ''}`} />
          </button>
        )}
      </div>

      {/* ── Card Content Body ────────────────────────────────── */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Organizer */}
          <p className="text-xs font-semibold text-indigo-600 mb-1 line-clamp-1 uppercase tracking-wide">
            {college ? `${college} • ${organizer}` : organizer}
          </p>

          {/* Title */}
          <Link to={`/hackathons/${_id}`}>
            <h3 className="text-base font-bold text-slate-900 hover:text-indigo-600 transition-colors line-clamp-1 mb-3">
              {title}
            </h3>
          </Link>

          {/* Meta Details */}
          <div className="space-y-2 text-xs text-slate-600 mb-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              <span className="text-slate-500">Dates:</span>
              <span className="font-medium text-slate-800">{formatDate(startDate)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              <span className="text-slate-500">Deadline:</span>
              <span className="font-semibold text-amber-700">{formatDate(registrationDeadline)}</span>
            </div>
            {location?.city && (
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                <span className="text-slate-500">Location:</span>
                <span className="font-medium text-slate-800 truncate">
                  {location.city}, {location.state}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <Users className="w-3.5 h-3.5 text-slate-400" />
                <span>{teamSize?.min || hackathon.teamSizeMin || 1}–{teamSize?.max || hackathon.teamSizeMax || 4} members</span>
              </div>
              {prizePool && prizePool !== 'TBA' && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                  <Trophy className="w-3 h-3 text-amber-600" />
                  {prizePool}
                </span>
              )}
            </div>
          </div>

          {/* Tags */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-4">
              {tags.slice(0, 3).map((tag, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200"
                >
                  #{tag}
                </span>
              ))}
              {tags.length > 3 && (
                <span className="text-[11px] text-slate-400 self-center">
                  +{tags.length - 3} more
                </span>
              )}
            </div>
          )}
        </div>

        {/* ── Footer Action ──────────────────────────────────── */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <Link
            to={`/hackathons/${_id}`}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-4 rounded-md text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-colors"
          >
            View Event & Teams
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default HackathonCard;
