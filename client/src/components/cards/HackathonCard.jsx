// ============================================================
// HACKATHON CARD - White, Black & Bright Blue Modern Design
// Features curated college/campus photography fallback,
// crisp contrast, blue accent pills, and dual action bar.
// ============================================================
import React, { useState } from 'react';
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
  Wifi,
  Building2,
} from 'lucide-react';
import { formatDate, optimizeCloudinaryUrl } from '../../utils/helpers';

// Curated high-resolution university campus, tech auditorium, & hackathon photos
const CAMPUS_PHOTOS = [
  'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=800&q=80', // Modern university campus building
  'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=800&q=80', // University courtyard & students
  'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=800&q=80', // Classic university hall
  'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80', // Tech hackathon / workshop room
  'https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?auto=format&fit=crop&w=800&q=80', // University library & study hall
  'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=800&q=80', // Tech conference / auditorium
  'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80', // Collaborative hackathon workspace
  'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80', // Developers collaborating on laptops
];

const getFallbackCampusPhoto = (seedStr = '') => {
  let hash = 0;
  for (let i = 0; i < seedStr.length; i += 1) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  return CAMPUS_PHOTOS[hash % CAMPUS_PHOTOS.length];
};

const MODE_STYLES = {
  Offline: 'bg-white/95 text-slate-900 border-indigo-200',
  Online:  'bg-indigo-700 text-white border-indigo-700',
  Hybrid:  'bg-slate-950 text-white border-slate-950',
};

const STATUS_STYLES = {
  Upcoming:  'bg-indigo-50 text-indigo-800 border-indigo-200',
  Ongoing:   'bg-indigo-700 text-white border-indigo-700',
  Completed: 'bg-white/95 text-slate-700 border-slate-200',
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

  const fallbackPhoto = getFallbackCampusPhoto(`${college || ''}-${organizer || ''}-${_id || title || ''}`);
  const [imgSrc, setImgSrc] = useState(
    bannerUrl ? optimizeCloudinaryUrl(bannerUrl, 800) : fallbackPhoto
  );

  const closingSoon = isClosingSoon(registrationDeadline);
  const venueLabel = college || (location?.city ? `${location.city} Campus` : organizer);

  return (
    <div
      className="pro-card tilt-card rounded-2xl overflow-hidden flex flex-col group bg-white border border-slate-200 hover:border-indigo-400 shadow-sm hover:shadow-xl hover:shadow-indigo-700/10 transition-all duration-300"
      data-cursor="VIEW"
    >
      {/* ── Campus / Event Photo Banner ──────────────────────── */}
      <div className="relative h-44 w-full bg-blue-950 overflow-hidden">
        <img
          src={imgSrc}
          alt={venueLabel ? `${title} at ${venueLabel}` : title}
          onError={() => {
            if (imgSrc !== fallbackPhoto) setImgSrc(fallbackPhoto);
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Crisp gradient overlay for readable badges & venue pill */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-transparent pointer-events-none" />

        {/* Top-left badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold border shadow-sm ${
              MODE_STYLES[mode] || 'bg-white/95 text-slate-900 border-indigo-200'
            }`}
          >
            {mode === 'Online' ? <Wifi className="w-2.5 h-2.5" /> : <Globe className="w-2.5 h-2.5" />}
            {mode}
          </span>
          {hackathon.approvalStatus === 'Pending' ? (
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-white/95 text-indigo-800 border border-indigo-200 shadow-sm">
              Pending Review
            </span>
          ) : (
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold border shadow-sm ${
                STATUS_STYLES[eventStatus] || 'bg-white/95 text-slate-800 border-slate-200'
              }`}
            >
              {eventStatus}
            </span>
          )}
        </div>

        {/* Bookmark */}
        {onToggleInterest && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onToggleInterest(_id);
            }}
            className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all border shadow-sm ${
              isInterested
                ? 'bg-indigo-700 border-indigo-600 text-white'
                : 'bg-white/95 border-white/80 text-slate-800 hover:text-indigo-700 hover:bg-white'
            }`}
            title={isInterested ? 'Remove interest' : 'Mark interested'}
            data-cursor="SAVE"
          >
            <Bookmark className={`w-3.5 h-3.5 ${isInterested ? 'fill-current' : ''}`} />
          </button>
        )}

        {/* Bottom-left college / venue overlay */}
        {venueLabel && (
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/95 backdrop-blur-md text-[11px] font-semibold text-slate-950 shadow-sm truncate max-w-[75%]">
              <Building2 className="w-3 h-3 text-indigo-700 flex-shrink-0" />
              <span className="truncate">{venueLabel}</span>
            </span>
            {prizePool && prizePool !== 'TBA' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-700 text-white text-[10px] font-mono font-bold shadow-sm flex-shrink-0">
                <Trophy className="w-3 h-3" /> {prizePool}
              </span>
            )}
          </div>
        )}
      </div>

      {/* ── Body ──────────────────────────────────────────────── */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <p className="text-[11px] font-mono font-semibold text-indigo-700 mb-1 truncate uppercase tracking-wide">
            {organizer}
          </p>
          <Link to={`/hackathons/${_id}`}>
            <h3 className="text-base font-display font-bold text-slate-950 hover:text-indigo-700 transition-colors line-clamp-1 mb-3">
              {title}
            </h3>
          </Link>

          {/* Meta Grid */}
          <div className="space-y-2 text-xs text-slate-700 mb-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-indigo-700 flex-shrink-0" />
              <span className="font-medium text-slate-900">{formatDate(startDate)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className={`w-3.5 h-3.5 flex-shrink-0 ${closingSoon ? 'text-indigo-700' : 'text-slate-600'}`} />
              <span className={closingSoon ? 'text-indigo-700 font-bold font-mono' : 'text-slate-700'}>
                Deadline: {formatDate(registrationDeadline)}
                {closingSoon ? ' · Closing Soon' : ''}
              </span>
            </div>
            {location?.city && (
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-indigo-700 flex-shrink-0" />
                <span className="text-slate-800 truncate">
                  {location.city}
                  {location.state ? `, ${location.state}` : ''}
                </span>
              </div>
            )}
            <div className="flex items-center gap-2 pt-0.5">
              <Users className="w-3.5 h-3.5 text-indigo-700 flex-shrink-0" />
              <span className="text-slate-800 font-medium">
                {teamSize?.min || 1}–{teamSize?.max || 4} members per team
              </span>
            </div>
          </div>

          {/* Domain tags */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-4">
              {tags.slice(0, 3).map((tag, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold text-indigo-800 border border-indigo-200 bg-indigo-50"
                >
                  #{tag}
                </span>
              ))}
              {tags.length > 3 && (
                <span className="text-[10px] font-mono font-semibold text-indigo-700 self-center">
                  +{tags.length - 3}
                </span>
              )}
            </div>
          )}
        </div>

        {/* ── Action Bar ──────────────────────────────────────── */}
        <div className="pt-3.5 border-t border-slate-100 flex gap-2">
          {onToggleInterest && (
            <button
              type="button"
              onClick={() => onToggleInterest(_id)}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold border transition-colors ${
                isInterested
                  ? 'bg-indigo-50 border-indigo-700 text-indigo-800'
                  : 'bg-white border-slate-300 text-slate-900 hover:border-indigo-600 hover:text-indigo-700'
              }`}
              data-cursor="SAVE"
            >
              {isInterested ? 'Interested' : 'Mark Interest'}
            </button>
          )}
          <Link
            to={`/hackathons/${_id}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold text-white bg-indigo-700 hover:bg-indigo-800 shadow-sm shadow-indigo-700/20 transition-colors"
            data-cursor="VIEW"
          >
            Find Builders <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default HackathonCard;
