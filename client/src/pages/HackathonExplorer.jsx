// ============================================================
// HACKATHON EXPLORER PAGE COMPONENT
// Features:
// - Multi-field search & filters: keyword, mode, eventStatus, city
// - Server-side pagination controls (page, limit, total, totalPages)
// - 3 UI states: Shimmer Loading, Empty State, Error Banner with Retry
// - Interest bookmarking with immediate UI feedback
// - "Submit Hackathon" CTA button
// - Clean edges, subtle border radius, Lucide icons, zero emojis
// ============================================================
import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, Plus, Filter, Calendar, MapPin, X } from 'lucide-react';
import { hackathonsAPI } from '../services/api';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useDebounce from '../hooks/useDebounce';
import HackathonCard from '../components/cards/HackathonCard';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import ErrorBanner from '../components/common/ErrorBanner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError } from '../utils/helpers';

export const HackathonExplorer = () => {
  useDocumentTitle('Explore Hackathons | HackMate');

  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [hackathons, setHackathons] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 9, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [mode, setMode] = useState('');
  const [eventStatus, setEventStatus] = useState('');
  const [city, setCity] = useState('');

  const debouncedSearch = useDebounce(searchQuery, 400);

  const fetchHackathons = useCallback(async (page = 1) => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page,
        limit: 9,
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
  }, [debouncedSearch, mode, eventStatus, city]);

  useEffect(() => {
    fetchHackathons(1);
  }, [fetchHackathons]);

  const handleToggleInterest = async (hackathonId) => {
    if (!user) {
      showError('Please sign in or create an account to bookmark hackathons.');
      navigate('/login', { state: { from: location } });
      return;
    }
    try {
      const res = await hackathonsAPI.toggleInterest(hackathonId);
      showSuccess(res.data.message || 'Bookmark updated');
    } catch (err) {
      showError(extractApiError(err));
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setMode('');
    setEventStatus('');
    setCity('');
  };

  return (
    <div className="space-y-6">
      {/* ── Page Header ──────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Explore Hackathons
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Discover upcoming hackathons, find recruiting teams, and mark your interest
          </p>
        </div>
        <Link
          to="/submit-hackathon"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-md shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Submit an Event</span>
        </Link>
      </div>

      {/* ── Search & Filters Bar ─────────────────────────────── */}
      <div className="bg-white p-4 sm:p-5 rounded-lg border border-slate-200 shadow-sm space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Keyword Search */}
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, tech tags, organizer..."
              className="w-full rounded-md border border-slate-200 py-2 pl-9 pr-3 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
          </div>

          {/* Mode Selector */}
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            className="rounded-md border border-slate-200 py-2 px-3 text-xs text-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none bg-white font-medium"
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
            className="rounded-md border border-slate-200 py-2 px-3 text-xs text-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none bg-white font-medium"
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
              className="w-full rounded-md border border-slate-200 py-2 pl-9 pr-3 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
            />
            <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
          </div>
        </div>

        {/* Clear filters badge if any active */}
        {(searchQuery || mode || eventStatus || city) && (
          <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 text-slate-500">
            <span>Filtering active results</span>
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-semibold"
            >
              <X className="w-3 h-3" />
              Clear All Filters
            </button>
          </div>
        )}
      </div>

      {/* ── Content Grid / UI States ─────────────────────────── */}
      {error && <ErrorBanner message={error} onRetry={() => fetchHackathons(pagination.page)} />}

      {loading ? (
        <LoadingSkeleton type="card" count={6} />
      ) : hackathons.length === 0 ? (
        <EmptyState
          icon={<Calendar className="w-6 h-6 text-indigo-600" />}
          title="No Hackathons Found"
          description="We could not find any hackathons matching your search query or filters. Try adjusting your criteria."
          actionLabel="Clear Filters"
          onAction={clearFilters}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {hackathons.map((hackathon) => (
            <HackathonCard
              key={hackathon._id}
              hackathon={hackathon}
              isInterested={user?.interestedHackathons?.some((item) => (item?._id || item) === hackathon._id)}
              onToggleInterest={handleToggleInterest}
            />
          ))}
        </div>
      )}

      {/* ── Pagination Controls ──────────────────────────────── */}
      {!loading && pagination?.totalPages > 1 && (
        <div className="flex items-center justify-between py-5 border-t border-slate-200">
          <p className="text-xs text-slate-500">
            Showing <strong className="text-slate-800">{((pagination?.page || 1) - 1) * (pagination?.limit || 9) + 1}</strong> to{' '}
            <strong className="text-slate-800">
              {Math.min((pagination?.page || 1) * (pagination?.limit || 9), pagination?.total || 0)}
            </strong>{' '}
            of <strong className="text-slate-800">{pagination?.total || 0}</strong> events
          </p>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              disabled={(pagination?.page || 1) <= 1}
              onClick={() => fetchHackathons((pagination?.page || 1) - 1)}
              className="px-3 py-1.5 rounded border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="text-xs font-semibold text-slate-700 px-2">
              Page {pagination?.page || 1} of {pagination?.totalPages || 1}
            </span>
            <button
              type="button"
              disabled={(pagination?.page || 1) >= (pagination?.totalPages || 1)}
              onClick={() => fetchHackathons((pagination?.page || 1) + 1)}
              className="px-3 py-1.5 rounded border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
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
