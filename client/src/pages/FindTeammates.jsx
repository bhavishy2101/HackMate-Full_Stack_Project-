// ============================================================
// FIND TEAMMATES PAGE COMPONENT
// Dual discovery views:
// 1. Smart Match Tab: deterministic 5-factor weighted algorithm recommendations
//    for a selected team the user leads.
// 2. Manual Search Tab: search by skill, preferred role, availability status,
//    experience level, and city with pagination.
// Clean edges, subtle border radius, Lucide icons, zero emojis
// ============================================================
import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import {
  Sparkles,
  Search,
  Users,
  Plus,
  ArrowRight,
  Filter,
  X,
  Send,
  MapPin,
  Shield,
} from 'lucide-react';
import { usersAPI, teamsAPI, matchingAPI, invitationsAPI } from '../services/api';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useDebounce from '../hooks/useDebounce';
import TeammateCard from '../components/cards/TeammateCard';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import ErrorBanner from '../components/common/ErrorBanner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError } from '../utils/helpers';

export const FindTeammates = () => {
  useDocumentTitle('Find Teammates | HackMate');

  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  // Default to 'manual' (Browse All Developers) or use query tab if specified
  const [activeTab, setActiveTab] = useState(() => {
    const tab = searchParams.get('tab');
    return tab === 'smart' ? 'smart' : 'manual';
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // ── Smart Match state ──────────────────────────────────────
  const [myLedTeams, setMyLedTeams] = useState([]);
  const [selectedTeamId, setSelectedTeamId] = useState('');
  const [smartMatches, setSmartMatches] = useState([]);

  // ── Manual Search state ────────────────────────────────────
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, totalPages: 1 });
  const [skillFilter, setSkillFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const debouncedSkill = useDebounce(skillFilter, 400);

  // Invite modal state
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [inviteRole, setInviteRole] = useState('');
  const [inviteMessage, setInviteMessage] = useState('');
  const [isSendingInvite, setIsSendingInvite] = useState(false);

  const currentUserId = user?._id || user?.id;

  // Fetch teams led by current user
  useEffect(() => {
    let isCurrent = true;
    const fetchTeamsLed = async () => {
      try {
        const res = await teamsAPI.getAll({ limit: 50 });
        if (!isCurrent) return;
        const led = (res.data?.data?.teams || []).filter(
          (t) => (t.leaderId?._id || t.leaderId) === currentUserId
        );
        setMyLedTeams(led);
        if (led.length > 0) {
          setSelectedTeamId(led[0]._id);
        }
      } catch (err) {
        console.error('Error fetching led teams:', err);
      }
    };
    if (currentUserId) {
      fetchTeamsLed();
    }
    return () => { isCurrent = false; };
  }, [currentUserId]);

  // Fetch Smart Matches when selectedTeamId changes
  const fetchSmartMatches = useCallback(async () => {
    if (!selectedTeamId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await matchingAPI.getUsersForTeam(selectedTeamId);
      setSmartMatches(res.data?.data?.matches || []);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }, [selectedTeamId]);

  // Fetch Manual Search
  const fetchManualUsers = useCallback(async (page = 1) => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page,
        limit: 12,
        ...(debouncedSkill && { skill: debouncedSkill }),
        ...(roleFilter && { role: roleFilter }),
        ...(availabilityFilter && { availability: availabilityFilter }),
        ...(cityFilter && { city: cityFilter }),
      };
      const res = await usersAPI.getAll(params);
      setUsers(res.data?.data?.users || []);
      setPagination(res.data?.data?.pagination || { page: 1, limit: 12, total: 0, totalPages: 1 });
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }, [debouncedSkill, roleFilter, availabilityFilter, cityFilter]);

  // Trigger data fetching on tab or filter change
  useEffect(() => {
    if (activeTab === 'smart') {
      if (selectedTeamId) {
        fetchSmartMatches();
      } else {
        setLoading(false);
      }
    } else {
      fetchManualUsers(1);
    }
  }, [activeTab, selectedTeamId, fetchSmartMatches, fetchManualUsers]);

  const handleOpenInvite = (candidate) => {
    if (!user) {
      showError('Please sign in or create an account to invite teammates.');
      navigate('/login', { state: { from: location } });
      return;
    }
    if (myLedTeams.length === 0) {
      showError('You must create or lead a team first before inviting candidates.');
      return;
    }
    setSelectedCandidate(candidate);
    setInviteRole(candidate.preferredRoles?.[0] || 'Team Member');
    setInviteMessage(`Hi ${candidate.name}, we would love for you to join our hackathon team!`);
    setInviteModalOpen(true);
  };

  const handleSendInviteSubmit = async (e) => {
    e.preventDefault();
    setIsSendingInvite(true);
    try {
      await invitationsAPI.send({
        receiverId: selectedCandidate._id,
        teamId: selectedTeamId || myLedTeams[0]._id,
        roleOffered: inviteRole,
        message: inviteMessage,
      });
      showSuccess(`Invitation sent to ${selectedCandidate.name}`);
      setInviteModalOpen(false);
    } catch (err) {
      showError(extractApiError(err));
    } finally {
      setIsSendingInvite(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* ── Page Header ──────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Find Teammates
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Connect with skilled participants using deterministic compatibility matching
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex p-1 bg-slate-100 rounded-md w-full sm:w-auto">
          <button
            type="button"
            onClick={() => {
              setActiveTab('smart');
              setSearchParams({ tab: 'smart' });
            }}
            className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded text-xs font-semibold transition-all ${
              activeTab === 'smart'
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Smart Recommendations</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('manual');
              setSearchParams({ tab: 'manual' });
            }}
            className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded text-xs font-semibold transition-all ${
              activeTab === 'manual'
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>Browse All Developers</span>
          </button>
        </div>
      </div>

      {error && <ErrorBanner message={error} />}

      {/* ── TAB 1: Smart Match Recommendations ───────────────── */}
      {activeTab === 'smart' && (
        <div className="space-y-6">
          {myLedTeams.length === 0 ? (
            <div className="bg-white rounded-lg border border-slate-200 p-8 text-center max-w-xl mx-auto shadow-sm">
              <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center mx-auto mb-3 border border-indigo-100">
                <Users className="w-6 h-6 text-indigo-600" />
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1.5">
                Create a Team to Unlock Smart Recommendations
              </h3>
              <p className="text-xs text-slate-500 mb-6 leading-relaxed">
                Our Smart Matching Engine identifies the exact skills your team needs and ranks candidate developers by compatibility score.
              </p>
              <div className="flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('manual');
                    setSearchParams({ tab: 'manual' });
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-md border border-slate-200 transition-colors"
                >
                  Browse All Developers
                </button>
                <Link
                  to="/create-team"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-md shadow-sm transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Team</span>
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* Team Selector Header */}
              <div className="bg-white p-4 sm:p-5 rounded-lg border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                    Matching Candidates For Team:
                  </label>
                  <select
                    value={selectedTeamId}
                    onChange={(e) => setSelectedTeamId(e.target.value)}
                    className="rounded-md border border-slate-200 py-2 px-3 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none bg-white"
                  >
                    {myLedTeams.map((team) => (
                      <option key={team._id} value={team._id}>
                        {team.name} ({team.hackathonId?.title || 'Hackathon'})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="text-xs text-indigo-700 bg-indigo-50 px-3 py-1.5 rounded-md border border-indigo-100 flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-indigo-600" />
                  <span><strong>5-Factor Algorithm Active:</strong> Skills (40%) + Event (25%) + Role (15%) + Location (10%) + Availability (10%)</span>
                </div>
              </div>

              {/* Matches Grid */}
              {loading ? (
                <LoadingSkeleton type="card" count={6} />
              ) : smartMatches.length === 0 ? (
                <EmptyState
                  icon={<Search className="w-6 h-6 text-indigo-600" />}
                  title="No Candidates Found"
                  description="We could not find available candidates matching this team's required skills. Try browsing manual search."
                  actionLabel="Search Manually"
                  onAction={() => {
                    setActiveTab('manual');
                    fetchManualUsers(1);
                  }}
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {smartMatches.map((match) => (
                    <TeammateCard
                      key={match.user?._id || match.user?.id}
                      user={match.user}
                      matchData={match}
                      onInvite={handleOpenInvite}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ── TAB 2: Manual Search ─────────────────────────────── */}
      {activeTab === 'manual' && (
        <div className="space-y-6">
          {/* Filter Bar */}
          <div className="bg-white p-4 sm:p-5 rounded-lg border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <input
                type="text"
                value={skillFilter}
                onChange={(e) => setSkillFilter(e.target.value)}
                placeholder="Filter by skill (e.g. React, Python)"
                className="w-full rounded-md border border-slate-200 py-2 pl-9 pr-3 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
            </div>

            <input
              type="text"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              placeholder="Filter by role (e.g. Frontend, ML)"
              className="rounded-md border border-slate-200 py-2 px-3 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
            />

            <select
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              className="rounded-md border border-slate-200 py-2 px-3 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none bg-white font-medium text-slate-700"
            >
              <option value="">All Availabilities</option>
              <option value="Available">Available</option>
              <option value="full_time">Full-Time</option>
              <option value="part_time">Part-Time</option>
              <option value="weekends">Weekends</option>
              <option value="In a Team">In a Team</option>
            </select>

            <div className="relative">
              <input
                type="text"
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                placeholder="Filter by city (e.g. Mumbai)"
                className="w-full rounded-md border border-slate-200 py-2 pl-9 pr-3 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
              />
              <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
            </div>
          </div>

          {/* User Results Grid */}
          {loading ? (
            <LoadingSkeleton type="card" count={6} />
          ) : users.length === 0 ? (
            <EmptyState
              icon={<Users className="w-6 h-6 text-indigo-600" />}
              title="No Participants Found"
              description="No participants match your search criteria. Try adjusting or clearing filters."
              actionLabel="Clear Filters"
              onAction={() => {
                setSkillFilter('');
                setRoleFilter('');
                setAvailabilityFilter('');
                setCityFilter('');
              }}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {users.map((u) => (
                <TeammateCard key={u._id} user={u} onInvite={handleOpenInvite} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {!loading && pagination?.totalPages > 1 && (
            <div className="flex items-center justify-between py-5 border-t border-slate-200">
              <p className="text-xs text-slate-500">
                Page <strong className="text-slate-800">{pagination?.page || 1}</strong> of{' '}
                <strong className="text-slate-800">{pagination?.totalPages || 1}</strong>
              </p>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  disabled={(pagination?.page || 1) <= 1}
                  onClick={() => fetchManualUsers((pagination?.page || 1) - 1)}
                  className="px-3 py-1.5 rounded border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={(pagination?.page || 1) >= (pagination?.totalPages || 1)}
                  onClick={() => fetchManualUsers((pagination?.page || 1) + 1)}
                  className="px-3 py-1.5 rounded border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Invite Candidate Modal ───────────────────────────── */}
      {inviteModalOpen && selectedCandidate && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-start justify-between mb-4">
              <div>
                <span className="text-[11px] font-semibold text-indigo-600 uppercase tracking-wider">
                  Send Team Invitation
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                  Invite {selectedCandidate.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInviteModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSendInviteSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Target Team
                </label>
                <select
                  value={selectedTeamId}
                  onChange={(e) => setSelectedTeamId(e.target.value)}
                  className="w-full rounded-md border border-slate-200 py-2 px-3 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none bg-white font-medium"
                >
                  {myLedTeams.map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Offered Role Slot
                </label>
                <input
                  type="text"
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  placeholder="e.g. Frontend Developer, AI/ML Specialist"
                  className="w-full rounded-md border border-slate-200 py-2 px-3 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Custom Invitation Message
                </label>
                <textarea
                  rows={3}
                  value={inviteMessage}
                  onChange={(e) => setInviteMessage(e.target.value)}
                  className="w-full rounded-md border border-slate-200 p-2.5 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                  required
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setInviteModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-md text-xs font-semibold text-slate-700 hover:bg-slate-100 border border-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSendingInvite}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold text-xs rounded-md shadow-sm transition-colors"
                >
                  <Send className="w-3 h-3" />
                  <span>{isSendingInvite ? 'Sending...' : 'Send Invitation'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FindTeammates;
