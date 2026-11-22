// ============================================================
// RECRUITMENT BOARD PAGE COMPONENT
// Features:
// - Search & filters: Hackathon filter, Skill filter, Open Role selector
// - Grid of TeamCards showing roster progress & open positions
// - Quick "Apply to Role" modal allowing users to choose an open slot
//   and write their custom application pitch
// - Clean edges, subtle border radius, Lucide icons, zero emojis
// ============================================================
import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Users, Plus, Search, Send, X, Briefcase, Filter } from 'lucide-react';
import { teamsAPI, hackathonsAPI } from '../services/api';
import useDocumentTitle from '../hooks/useDocumentTitle';
import TeamCard from '../components/cards/TeamCard';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import ErrorBanner from '../components/common/ErrorBanner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError } from '../utils/helpers';

export const RecruitmentBoard = () => {
  useDocumentTitle('Recruitment Board | HackMate');

  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [teams, setTeams] = useState([]);
  const [hackathonsList, setHackathonsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [selectedHackathon, setSelectedHackathon] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  // Application Modal state
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [appliedRole, setAppliedRole] = useState('');
  const [pitchMessage, setPitchMessage] = useState('');
  const [isApplying, setIsApplying] = useState(false);

  const fetchTeams = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        status: 'Recruiting',
        ...(selectedHackathon && { hackathonId: selectedHackathon }),
        ...(skillFilter && { skill: skillFilter }),
        ...(roleFilter && { role: roleFilter }),
      };
      const res = await teamsAPI.getAll(params);
      setTeams(res.data.data.teams || []);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }, [selectedHackathon, skillFilter, roleFilter]);

  useEffect(() => {
    fetchTeams();
  }, [fetchTeams]);

  // Load hackathons list for filter dropdown
  useEffect(() => {
    const loadHackathons = async () => {
      try {
        const res = await hackathonsAPI.getAll({ limit: 50 });
        setHackathonsList(res.data.data.hackathons || []);
      } catch (err) {
        console.error('Error fetching hackathons list:', err);
      }
    };
    loadHackathons();
  }, []);

  const openApplyModal = (team) => {
    if (!user) {
      showError('Please sign in or create an account to apply to teams.');
      navigate('/login', { state: { from: location } });
      return;
    }
    setSelectedTeam(team);
    const unfilled = team.openPositions?.find((p) => !p.isFilled);
    setAppliedRole(unfilled ? unfilled.role : 'General Contributor');
    setPitchMessage('');
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!pitchMessage.trim()) {
      showError('Please provide a message explaining your background and interest.');
      return;
    }

    setIsApplying(true);
    try {
      await teamsAPI.apply(selectedTeam._id, {
        positionApplied: appliedRole,
        message: pitchMessage.trim(),
      });
      showSuccess('Application submitted! The team leader has been notified.');
      setSelectedTeam(null);
      fetchTeams();
    } catch (err) {
      showError(extractApiError(err));
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* ── Page Header ──────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Team Recruitment Board
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Browse open hackathon teams looking for developers, designers, and specialists
          </p>
        </div>
        <Link
          to="/create-team"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-md shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Register a Team</span>
        </Link>
      </div>

      {/* ── Filter Controls Bar ──────────────────────────────── */}
      <div className="bg-white p-4 sm:p-5 rounded-lg border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Hackathon Selector */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Event Filter
          </label>
          <select
            value={selectedHackathon}
            onChange={(e) => setSelectedHackathon(e.target.value)}
            className="w-full rounded-md border border-slate-200 py-2 px-3 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none bg-white font-medium text-slate-700"
          >
            <option value="">All Hackathon Events</option>
            {hackathonsList.map((h) => (
              <option key={h._id} value={h._id}>
                {h.title}
              </option>
            ))}
          </select>
        </div>

        {/* Required Skill Filter */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Skill Needed
          </label>
          <div className="relative">
            <input
              type="text"
              value={skillFilter}
              onChange={(e) => setSkillFilter(e.target.value)}
              placeholder="e.g. React, Python, UI/UX"
              className="w-full rounded-md border border-slate-200 py-2 pl-9 pr-3 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
          </div>
        </div>

        {/* Open Role Filter */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Open Role
          </label>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="w-full rounded-md border border-slate-200 py-2 px-3 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none bg-white font-medium text-slate-700"
          >
            <option value="">All Open Roles</option>
            <option value="Frontend">Frontend Developer</option>
            <option value="Backend">Backend Developer</option>
            <option value="Full Stack">Full Stack Engineer</option>
            <option value="AI/ML">AI / Machine Learning</option>
            <option value="UI/UX">UI/UX Designer</option>
            <option value="Mobile">Mobile App Dev</option>
            <option value="DevOps">DevOps / Cloud</option>
          </select>
        </div>
      </div>

      {/* ── Content Grid / States ────────────────────────────── */}
      {error && <ErrorBanner message={error} onRetry={fetchTeams} />}

      {loading ? (
        <LoadingSkeleton type="card" count={6} />
      ) : teams.length === 0 ? (
        <EmptyState
          icon={<Users className="w-6 h-6 text-indigo-600" />}
          title="No Open Teams Found"
          description="There are currently no recruiting teams matching your filters. Create your own team or check back soon."
          actionLabel="Create Team"
          actionLink="/create-team"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {teams.map((team) => (
            <TeamCard key={team._id} team={team} onApply={openApplyModal} />
          ))}
        </div>
      )}

      {/* ── Apply to Role Modal ──────────────────────────────── */}
      {selectedTeam && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-lg w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-start justify-between mb-4">
              <div>
                <span className="text-[11px] font-semibold text-indigo-600 uppercase tracking-wider">
                  Apply to Join
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                  {selectedTeam.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTeam(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleApplySubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Select Role Slot
                </label>
                <select
                  value={appliedRole}
                  onChange={(e) => setAppliedRole(e.target.value)}
                  className="w-full rounded-md border border-slate-200 py-2 px-3 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none bg-white font-medium text-slate-700"
                >
                  {selectedTeam.openPositions
                    ?.filter((p) => !p.isFilled)
                    .map((p, idx) => (
                      <option key={idx} value={p.role}>
                        {p.role} {p.skillRequired ? `(Needs: ${p.skillRequired})` : ''}
                      </option>
                    ))}
                  <option value="General Contributor">General Contributor</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Your Pitch and Experience
                </label>
                <textarea
                  rows={4}
                  value={pitchMessage}
                  onChange={(e) => setPitchMessage(e.target.value)}
                  placeholder="Share relevant skills, past hackathon projects, GitHub links, and how you can help this team win..."
                  className="w-full rounded-md border border-slate-200 p-2.5 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                  required
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedTeam(null)}
                  className="px-3.5 py-1.5 rounded-md text-xs font-semibold text-slate-700 hover:bg-slate-100 border border-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isApplying}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold text-xs rounded-md shadow-sm transition-colors"
                >
                  <Send className="w-3 h-3" />
                  <span>{isApplying ? 'Submitting...' : 'Send Application'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecruitmentBoard;
