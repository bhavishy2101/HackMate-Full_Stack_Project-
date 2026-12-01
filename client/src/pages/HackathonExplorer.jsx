// ============================================================
// HACKATHON EXPLORER PAGE COMPONENT — Dark Zinc Design System
// Features:
// - Multi-field search & filters: keyword, mode, eventStatus, city, saved/interested
// - Interested hackathons automatically appear first
// - Instant optimistic interest bookmarking synced with AuthContext
// - Server-side pagination controls
// ============================================================
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, Plus, Bookmark, Calendar, MapPin, X } from 'lucide-react';
import { hackathonsAPI } from '../services/api';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useDebounce from '../hooks/useDebounce';
import useScrollReveal from '../hooks/useScrollReveal';
import HackathonCard from '../components/cards/HackathonCard';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import ErrorBanner from '../components/common/ErrorBanner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError } from '../utils/helpers';

export const HackathonExplorer = () => {
  useDocumentTitle('Explore Hackathons | HackMate');

  const { user, checkAuth } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [hackathons, setHackathons] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 9, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [scrollY, setScrollY] = useState(0);
  useScrollReveal([loading, hackathons.length]);

  useEffect(() => {
    let rafId = null;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        setScrollY(window.scrollY || 0);
        rafId = null;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [mode, setMode] = useState('');
  const [eventStatus, setEventStatus] = useState('');
  const [city, setCity] = useState('');
  const [onlyInterested, setOnlyInterested] = useState(false);

  // Optimistic interested IDs synced with user.interestedHackathons
  const [interestedIds, setInterestedIds] = useState(() =>
    (user?.interestedHackathons || []).map((item) => item?._id || item)
  );

  useEffect(() => {
    setInterestedIds((user?.interestedHackathons || []).map((item) => item?._id || item));
  }, [user?.interestedHackathons]);

  const debouncedSearch = useDebounce(searchQuery, 400);

  const fetchHackathons = useCallback(async (page = 1) => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page,
        limit: onlyInterested ? 50 : 9,
        ...(debouncedSearch && { q: debouncedSearch }),
        ...(mode && { mode }),
        ...(eventStatus && { eventStatus }),
        ...(city && { city }),
      };
      const res = await hackathonsAPI.getAll(params);
      setHackathons(res.data.data.hackathons || []);
      setPagination(res.data.data.pagination);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, mode, eventStatus, city, onlyInterested]);

  useEffect(() => {
    fetchHackathons(1);
  }, [fetchHackathons]);

  const handleToggleInterest = async (hackathonId) => {
    if (!user) {
      showError('Please sign in or create an account to bookmark hackathons.');
      navigate('/login', { state: { from: location } });
      return;
    }

    const wasInterested = interestedIds.includes(hackathonId);
    // Optimistic immediate UI update
    setInterestedIds((prev) =>
      wasInterested ? prev.filter((id) => id !== hackathonId) : [...prev, hackathonId]
    );

    try {
      const res = await hackathonsAPI.toggleInterest(hackathonId);
      showSuccess(res.data.message || (wasInterested ? 'Removed from saved' : 'Marked as interested'));
      // Sync AuthContext user so Dashboard bookmarks count & other pages stay updated
      await checkAuth();
    } catch (err) {
      // Revert optimistic update on failure
      setInterestedIds((prev) =>
        wasInterested ? [...prev, hackathonId] : prev.filter((id) => id !== hackathonId)
      );
      showError(extractApiError(err));
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setMode('');
    setEventStatus('');
    setCity('');
    setOnlyInterested(false);
  };

  // Sort interested hackathons first, and filter if "Saved Only" is active
  const displayedHackathons = useMemo(() => {
    const idSet = new Set(interestedIds);
    const filtered = onlyInterested
      ? hackathons.filter((h) => idSet.has(h._id))
      : hackathons;

    return [...filtered].sort((a, b) => {
      const aInt = idSet.has(a._id) ? 1 : 0;
      const bInt = idSet.has(b._id) ? 1 : 0;
      return bInt - aInt;
    });
  }, [hackathons, interestedIds, onlyInterested]);

  return (
    <div className="space-y-6">
      {/* ── Page Header ──────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-talina font-extrabold text-[#312E81] tracking-tight">
            Search and Find Opportunities
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Discover upcoming college &amp; online hackathons, find recruiting teams, and mark your interest
          </p>
        </div>
        <Link
          to="/submit-hackathon"
          className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 bg-[#312E81] hover:bg-[#1E1B4B] text-white font-semibold text-xs rounded-full shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Submit an Event</span>
        </Link>
      </div>

      {/* ── Search & Filters Bar ─────────────────────────────── */}
      <div className="pro-card p-4 sm:p-5 rounded-2xl space-y-3 border border-slate-200 bg-white shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Keyword Search */}
          <div className="relative lg:col-span-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, tech tags, organizer..."
              className="w-full rounded-lg border border-slate-200 bg-white text-slate-950 placeholder-slate-400 font-mono py-2 pl-9 pr-3 text-xs focus:border-indigo-700 outline-none transition-colors"
            />
            <Search className="w-3.5 h-3.5 text-indigo-700 absolute left-3 top-2.5" />
          </div>

          {/* Mode Selector */}
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            className="rounded-lg border border-slate-200 py-2 px-3 text-xs text-slate-900 focus:border-indigo-700 outline-none bg-white font-mono"
          >
            <option value="">All Modes</option>
            <option value="Online">Online</option>
            <option value="Offline">Offline</option>
            <option value="Hybrid">Hybrid</option>
          </select>

          {/* Status Selector */}
          <select
            value={eventStatus}
            onChange={(e) => setEventStatus(e.target.value)}
            className="rounded-lg border border-slate-200 py-2 px-3 text-xs text-slate-900 focus:border-indigo-700 outline-none bg-white font-mono"
          >
            <option value="">All Statuses</option>
            <option value="Upcoming">Upcoming</option>
            <option value="Ongoing">Ongoing</option>
            <option value="Completed">Completed</option>
          </select>

          {/* City / Location Input */}
          <div className="relative">
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Filter by city (e.g. Mumbai)"
              className="w-full rounded-lg border border-slate-200 bg-white text-slate-950 placeholder-slate-400 font-mono py-2 pl-9 pr-3 text-xs focus:border-indigo-700 outline-none transition-colors"
            />
            <MapPin className="w-3.5 h-3.5 text-indigo-700 absolute left-3 top-2.5" />
          </div>
        </div>

        {/* Saved / Interested Toggle + Clear Filters */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
          <button
            type="button"
            onClick={() => {
              if (!user) {
                showError('Please sign in to view your saved hackathons.');
                navigate('/login', { state: { from: location } });
                return;
              }
              setOnlyInterested((prev) => !prev);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors ${
              onlyInterested
                ? 'bg-indigo-700 border-indigo-700 text-white shadow-sm'
                : 'bg-indigo-50/60 border-indigo-200 text-slate-900 hover:bg-indigo-50 hover:border-indigo-400'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${onlyInterested ? 'fill-current text-white' : 'text-indigo-700'}`} />
            <span>Saved / Interested</span>
            {user && (
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                  onlyInterested
                    ? 'bg-white/20 text-white'
                    : 'bg-white text-indigo-800 border border-indigo-200'
                }`}
              >
                {interestedIds.length}
              </span>
            )}
          </button>

          {(searchQuery || mode || eventStatus || city || onlyInterested) && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-xs font-mono text-indigo-700 hover:text-blue-800 font-semibold"
            >
              <X className="w-3 h-3" />
              Clear All Filters
            </button>
          )}
        </div>
      </div>

      {/* ── Dedicated Non-Overlapping Scroll-Sliding HACKATHON Band ── */}
      <div className="overflow-hidden py-2.5 border-y border-indigo-100 select-none" aria-hidden="true">
        <div
          className="whitespace-nowrap font-talina font-extrabold uppercase tracking-tight text-indigo-900/15 text-3xl sm:text-5xl leading-none transition-transform duration-150 ease-out will-change-transform"
          style={{ transform: `translate3d(${Math.max(-220, 80 - scrollY * 0.25)}px, 0, 0)` }}
        >
          HACKATHON &nbsp;·&nbsp; HACKATHON &nbsp;·&nbsp; HACKATHON &nbsp;·&nbsp; HACKATHON
        </div>
      </div>

      {/* ── Content Grid / UI States ─────────────────────────── */}
      {error && <ErrorBanner message={error} onRetry={() => fetchHackathons(pagination.page)} />}

      {loading ? (
        <LoadingSkeleton type="card" count={6} />
      ) : displayedHackathons.length === 0 ? (
        <EmptyState
          icon={<Calendar className="w-6 h-6 text-zinc-950" />}
          title={onlyInterested ? 'No Saved Hackathons Yet' : 'No Hackathons Found'}
          description={
            onlyInterested
              ? 'Mark hackathons as interested to save them here and keep them pinned at the top.'
              : 'We could not find any hackathons matching your search query or filters. Try adjusting your criteria.'
          }
          actionLabel={onlyInterested ? 'Show All Hackathons' : 'Clear Filters'}
          onAction={clearFilters}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayedHackathons.map((hackathon) => (
            <HackathonCard
              key={hackathon._id}
              hackathon={hackathon}
              isInterested={interestedIds.includes(hackathon._id)}
              onToggleInterest={handleToggleInterest}
            />
          ))}
        </div>
      )}

      {/* ── Pagination Controls ──────────────────────────────── */}
      {!loading && !onlyInterested && pagination?.totalPages > 1 && (
        <div className="flex items-center justify-between py-5 border-t border-zinc-200">
          <p className="text-xs font-mono text-zinc-400">
            Showing <strong className="text-zinc-800">{((pagination?.page || 1) - 1) * (pagination?.limit || 9) + 1}</strong> to{' '}
            <strong className="text-zinc-800">
              {Math.min((pagination?.page || 1) * (pagination?.limit || 9), pagination?.total || 0)}
            </strong>{' '}
            of <strong className="text-zinc-800">{pagination?.total || 0}</strong> events
          </p>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              disabled={(pagination?.page || 1) <= 1}
              onClick={() => fetchHackathons((pagination?.page || 1) - 1)}
              className="px-3 py-1.5 rounded border border-zinc-200 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="text-xs font-mono font-semibold text-zinc-700 px-2">
              Page {pagination?.page || 1} of {pagination?.totalPages || 1}
            </span>
            <button
              type="button"
              disabled={(pagination?.page || 1) >= (pagination?.totalPages || 1)}
              onClick={() => fetchHackathons((pagination?.page || 1) + 1)}
              className="px-3 py-1.5 rounded border border-zinc-200 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default HackathonExplorer;
