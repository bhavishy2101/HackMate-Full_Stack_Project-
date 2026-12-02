// ============================================================
// HACKATHON DETAILS PAGE COMPONENT
// Features:
// - Comprehensive event view with banner, dates, prize pool, rules
// - Official external registration link (target="_blank" rel="noopener noreferrer")
// - "Mark Interested" toggle
// - Tabbed navigation: About, Rules, Eligibility & Recruiting Teams
// - Clean edges, subtle border radius, Lucide icons, zero emojis
// ============================================================
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Trophy,
  Globe,
  MapPin,
  Bookmark,
  ExternalLink,
  FileText,
  Users,
  Calendar,
  Clock,
  ArrowLeft,
  Plus,
} from 'lucide-react';
import { hackathonsAPI, teamsAPI } from '../services/api';
import useDocumentTitle from '../hooks/useDocumentTitle';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import ErrorBanner from '../components/common/ErrorBanner';
import TeamCard from '../components/cards/TeamCard';
import EmptyState from '../components/common/EmptyState';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatDate, getStatusColor, extractApiError } from '../utils/helpers';

export const HackathonDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [hackathon, setHackathon] = useState(null);
  const [interestedCount, setInterestedCount] = useState(0);
  const [teams, setTeams] = useState([]);
  const [activeTab, setActiveTab] = useState('about');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isInterested, setIsInterested] = useState(false);

  useDocumentTitle(hackathon ? `${hackathon.title} | HackMate` : 'Hackathon Details');

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      setError('');
      try {
        const [hackRes, teamRes] = await Promise.all([
          hackathonsAPI.getById(id),
          teamsAPI.getAll({ hackathonId: id }),
        ]);

        const hackData = hackRes.data.data.hackathon;
        setHackathon(hackData);
        setInterestedCount(hackRes.data.data.interestedCount || 0);
        setTeams(teamRes.data.data.teams || []);

        if (user && user.interestedHackathons) {
          setIsInterested(
            user.interestedHackathons.some((item) => (item._id || item) === id)
          );
        }
      } catch (err) {
        setError(extractApiError(err));
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id, user]);

  const handleToggleInterest = async () => {
    if (!user) {
      showError('Please sign in or create an account to bookmark this hackathon.');
      navigate('/login', { state: { from: location } });
      return;
    }
    try {
      const res = await hackathonsAPI.toggleInterest(id);
      setIsInterested(res.data.data.interested);
      setInterestedCount((prev) => (res.data.data.interested ? prev + 1 : Math.max(0, prev - 1)));
      showSuccess(res.data.message || 'Bookmark updated');
    } catch (err) {
      showError(extractApiError(err));
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto py-6">
        <LoadingSkeleton type="detail" />
      </div>
    );
  }

  if (error || !hackathon) {
    return (
      <div className="max-w-3xl mx-auto py-12">
        <ErrorBanner message={error || 'Hackathon not found'} />
        <div className="text-center mt-6">
          <Link
            to="/hackathons"
            className="inline-flex items-center gap-1.5 text-zinc-950 font-semibold hover:underline text-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Return to Hackathon Explorer
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* ── Banner & Header Card ─────────────────────────────── */}
      <div className="pro-card rounded-xl overflow-hidden">
        {/* Banner Graphic */}
        <div className="relative h-60 sm:h-80 w-full bg-zinc-50">
          {hackathon.bannerUrl ? (
            <img
              src={hackathon.bannerUrl}
              alt={hackathon.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-zinc-950 p-6 bg-white">
              <Trophy className="w-12 h-12 text-zinc-950 mb-2" />
              <span className="text-lg font-display font-bold text-zinc-800">{hackathon.organizer}</span>
            </div>
          )}

          <div className="absolute top-4 left-4 flex gap-2">
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded text-xs font-mono font-semibold bg-zinc-50 text-zinc-950 backdrop-blur border border-zinc-300">
              <Globe className="w-3 h-3" />
              {hackathon.mode}
            </span>
            <span className={`px-3 py-1 rounded text-xs font-mono font-semibold ${getStatusColor(hackathon.eventStatus)}`}>
              {hackathon.eventStatus}
            </span>
          </div>
        </div>

        {/* Event Header Info */}
        <div className="p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-6 border-b border-zinc-200">
            <div>
              <p className="text-xs font-mono font-semibold text-zinc-950 mb-1">
                {hackathon.college ? `${hackathon.college} · ` : ''}
                {hackathon.organizer}
              </p>
              <h1 className="text-xl sm:text-3xl font-display font-bold text-zinc-950 tracking-tight">
                {hackathon.title}
              </h1>
              {hackathon.location?.venue && (
                <p className="text-xs sm:text-sm text-zinc-400 mt-2 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-zinc-500 flex-shrink-0" />
                  <span>
                    {hackathon.location.venue}, {hackathon.location.city}, {hackathon.location.state}
                  </span>
                </p>
              )}
            </div>

            {/* CTAs: Official Link & Interest */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleToggleInterest}
                className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-all inline-flex items-center gap-1.5 ${
                  isInterested
                    ? 'bg-zinc-100 text-zinc-800 border border-zinc-300'
                    : 'bg-white text-zinc-700 hover:bg-zinc-200 border border-zinc-200'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isInterested ? 'fill-current text-zinc-800' : 'text-zinc-400'}`} />
                <span>{isInterested ? 'Bookmarked' : 'Bookmark'}</span>
                <span className="ml-1 px-1.5 py-0.5 rounded bg-zinc-50 text-[10px] font-mono font-bold text-zinc-800 border border-zinc-200">
                  {interestedCount}
                </span>
              </button>

              <a
                href={hackathon.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs rounded-md transition-colors inline-flex items-center gap-1.5"
              >
                <span>Official Site</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Quick Info Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 text-xs text-zinc-400">
            <div className="p-3 bg-zinc-50 rounded-md border border-zinc-200">
              <span className="text-zinc-500 block text-[11px] font-mono font-semibold">Event Start</span>
              <strong className="text-zinc-950 text-sm mt-0.5 block">{formatDate(hackathon.startDate)}</strong>
            </div>
            <div className="p-3 bg-zinc-50 rounded-md border border-zinc-200">
              <span className="text-zinc-500 block text-[11px] font-mono font-semibold">Deadline</span>
              <strong className="text-zinc-800 text-sm mt-0.5 block">{formatDate(hackathon.registrationDeadline)}</strong>
            </div>
            <div className="p-3 bg-zinc-50 rounded-md border border-zinc-200">
              <span className="text-zinc-500 block text-[11px] font-mono font-semibold">Team Size</span>
              <strong className="text-zinc-950 text-sm mt-0.5 block">{hackathon.teamSize?.min || 1} to {hackathon.teamSize?.max} members</strong>
            </div>
            <div className="p-3 bg-zinc-50 rounded-md border border-zinc-200">
              <span className="text-zinc-500 block text-[11px] font-mono font-semibold">Prize Pool</span>
              <strong className="text-zinc-950 text-sm mt-0.5 block">{hackathon.prizePool || 'TBA'}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* ── Tabs Navigation ──────────────────────────────────── */}
      <div className="flex border-b border-zinc-200 space-x-6 text-xs sm:text-sm font-semibold">
        <button
          type="button"
          onClick={() => setActiveTab('about')}
          className={`pb-3 border-b-2 transition-colors inline-flex items-center gap-1.5 ${
            activeTab === 'about'
              ? 'border-zinc-300 text-zinc-950'
              : 'border-transparent text-zinc-400 hover:text-zinc-950'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>About and Guidelines</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('teams')}
          className={`pb-3 border-b-2 transition-colors inline-flex items-center gap-1.5 ${
            activeTab === 'teams'
              ? 'border-zinc-300 text-zinc-950'
              : 'border-transparent text-zinc-400 hover:text-zinc-950'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Recruiting Teams ({teams.length})</span>
        </button>
      </div>

      {/* ── Tab Content ──────────────────────────────────────── */}
      {activeTab === 'about' && (
        <div className="bg-white rounded-lg border border-zinc-200 p-6 sm:p-8 space-y-6 shadow-sm">
          <div>
            <h3 className="text-sm font-bold text-zinc-950 mb-2">Description</h3>
            <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed whitespace-pre-line">
              {hackathon.description}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold text-zinc-950 mb-2">Eligibility Criteria</h3>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed bg-zinc-50 p-4 rounded-md border border-zinc-200">
              {hackathon.eligibility || 'Open to all university students.'}
            </p>
          </div>

          {hackathon.tags?.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-zinc-950 mb-2">Themes and Tracks</h3>
              <div className="flex flex-wrap gap-2">
                {hackathon.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded text-xs font-semibold bg-zinc-100 text-zinc-950 border border-zinc-300"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-zinc-200 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
            <span>
              Organizer: <strong className="text-zinc-700">{hackathon.organizer}</strong>
              {hackathon.organizerEmail && (
                <span className="ml-2 text-zinc-500">({hackathon.organizerEmail})</span>
              )}
            </span>
            <span>Created on: {formatDate(hackathon.createdAt)}</span>
          </div>
        </div>
      )}

      {activeTab === 'teams' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <p className="text-xs sm:text-sm text-zinc-400">
              Teams actively recruiting for <strong>{hackathon.title}</strong>
            </p>
            <Link
              to="/create-team"
              className="inline-flex items-center gap-1 px-3.5 py-2 bg-indigo-700 hover:bg-indigo-800 text-white font-semibold text-xs rounded-md shadow-sm transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Team for Event</span>
            </Link>
          </div>

          {teams.length === 0 ? (
            <EmptyState
              icon={<Users className="w-6 h-6 text-zinc-950" />}
              title="No Teams Formed Yet"
              description={`Be the first to form a team for ${hackathon.title} and recruit teammates.`}
              actionLabel="Create Team"
              actionLink="/create-team"
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {teams.map((team) => (
                <TeamCard key={team._id} team={team} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default HackathonDetails;
