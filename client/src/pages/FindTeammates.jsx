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
  const [skillFilter, setSkillFilter] = useState(
    () => searchParams.get('skills') || searchParams.get('skill') || ''
  );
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
      const rawMatches = res.data?.data?.matches || [];
      setSmartMatches(
        currentUserId
          ? rawMatches.filter((m) => (m.user?._id || m.user?.id) !== currentUserId)
          : rawMatches
      );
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
      const rawUsers = res.data?.data?.users || [];
      setUsers(
        currentUserId
          ? rawUsers.filter((u) => (u._id || u.id) !== currentUserId)
          : rawUsers
      );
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-zinc-950 tracking-tight">
            Find Teammates
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">
            Connect with skilled participants using deterministic compatibility matching
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex p-1 bg-white rounded-md w-full sm:w-auto">
          <button
            type="button"
            onClick={() => {
              setActiveTab('smart');
              setSearchParams({ tab: 'smart' });
            }}
            className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded text-xs font-semibold transition-all ${
              activeTab === 'smart'
                ? 'bg-white text-zinc-950 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-950'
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
                ? 'bg-white text-zinc-950 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-950'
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
            <div className="bg-white rounded-lg border border-zinc-200 p-8 text-center max-w-xl mx-auto shadow-sm">
              <div className="w-12 h-12 bg-zinc-100 text-zinc-950 rounded-lg flex items-center justify-center mx-auto mb-3 border border-zinc-300">
                <Users className="w-6 h-6 text-zinc-950" />
              </div>
              <h3 className="text-base font-bold text-zinc-950 mb-1.5">
                Create a Team to Unlock Smart Recommendations
              </h3>
              <p className="text-xs text-zinc-400 mb-6 leading-relaxed">
                Our Smart Matching Engine identifies the exact skills your team needs and ranks candidate developers by compatibility score.
              </p>
              <div className="flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('manual');
                    setSearchParams({ tab: 'manual' });
                  }}
                  className="px-4 py-2 bg-white hover:bg-zinc-200 text-zinc-700 text-xs font-semibold rounded-md border border-zinc-200 transition-colors"
                >
                  Browse All Developers
                </button>
                <Link
                  to="/create-team"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-semibold rounded-md shadow-sm transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Team</span>
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* Team Selector Header */}
              <div className="bg-white p-4 sm:p-5 rounded-lg border border-zinc-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-500 tracking-normal mb-1">
                    Matching Candidates For Team:
                  </label>
                  <select
                    value={selectedTeamId}
                    onChange={(e) => setSelectedTeamId(e.target.value)}
                    className="rounded-md border border-zinc-200 py-2 px-3 text-xs font-semibold text-zinc-950 focus:border-zinc-950 focus:ring-1 focus:ring-blue-500 outline-none bg-white"
                  >
                    {myLedTeams.map((team) => (
                      <option key={team._id} value={team._id}>
                        {team.name} ({team.hackathonId?.title || 'Hackathon'})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="text-xs text-zinc-950 bg-zinc-100 px-3 py-1.5 rounded-md border border-zinc-300 flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-zinc-950" />
                  <span><strong>5-Factor Algorithm Active:</strong> Skills (40%) + Event (25%) + Role (15%) + Location (10%) + Availability (10%)</span>
                </div>
              </div>

              {/* Matches Grid */}
              {loading ? (
                <LoadingSkeleton type="card" count={6} />
              ) : smartMatches.length === 0 ? (
                <EmptyState
                  icon={<Search className="w-6 h-6 text-zinc-950" />}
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
          <div className="pro-card p-4 sm:p-5 rounded-lg grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <input
                type="text"
                value={skillFilter}
                onChange={(e) => setSkillFilter(e.target.value)}
                placeholder="Filter by skill (e.g. React, Python)"
                className="w-full rounded-md border border-zinc-200 bg-zinc-50 text-zinc-950 placeholder-zinc-400 font-mono py-2 pl-9 pr-3 text-xs focus:border-zinc-600 outline-none"
              />
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-2.5" />
            </div>

            <input
              type="text"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              placeholder="Filter by role (e.g. Frontend, ML)"
              className="rounded-md border border-zinc-200 bg-zinc-50 text-zinc-950 placeholder-zinc-400 font-mono py-2 px-3 text-xs focus:border-zinc-600 outline-none"
            />

            <select
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              className="rounded-md border border-zinc-200 py-2 px-3 text-xs focus:border-zinc-600 outline-none bg-zinc-50 font-mono font-medium text-zinc-700"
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
                className="w-full rounded-md border border-zinc-200 bg-zinc-50 text-zinc-950 placeholder-zinc-400 font-mono py-2 pl-9 pr-3 text-xs focus:border-zinc-600 outline-none"
              />
              <MapPin className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-2.5" />
            </div>
          </div>

          {/* User Results Grid */}
          {loading ? (
            <LoadingSkeleton type="card" count={6} />
          ) : users.length === 0 ? (
            <EmptyState
              icon={<Users className="w-6 h-6 text-zinc-950" />}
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
            <div className="flex items-center justify-between py-5 border-t border-zinc-200">
              <p className="text-xs text-zinc-400">
                Page <strong className="text-zinc-800">{pagination?.page || 1}</strong> of{' '}
                <strong className="text-zinc-800">{pagination?.totalPages || 1}</strong>
              </p>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  disabled={(pagination?.page || 1) <= 1}
                  onClick={() => fetchManualUsers((pagination?.page || 1) - 1)}
                  className="px-3 py-1.5 rounded border border-zinc-200 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={(pagination?.page || 1) >= (pagination?.totalPages || 1)}
                  onClick={() => fetchManualUsers((pagination?.page || 1) + 1)}
                  className="px-3 py-1.5 rounded border border-zinc-200 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-50"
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
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="pro-card rounded-xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-start justify-between mb-4">
              <div>
                <span className="text-[11px] font-mono font-semibold text-zinc-950">
                  Send Team Invitation
                </span>
                <h3 className="text-lg font-display font-bold text-zinc-950 mt-0.5">
                  Invite {selectedCandidate.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInviteModalOpen(false)}
                className="text-zinc-500 hover:text-zinc-700 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSendInviteSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Target Team
                </label>
                <select
                  value={selectedTeamId}
                  onChange={(e) => setSelectedTeamId(e.target.value)}
                  className="w-full rounded-md border border-zinc-200 bg-zinc-50 text-zinc-950 py-2 px-3 text-xs focus:border-zinc-600 outline-none font-mono"
                >
                  {myLedTeams.map((t) => (
                    <option key={t._id} value={t._id} className="bg-white">
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Offered Role Slot
                </label>
                <input
                  type="text"
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  placeholder="e.g. Frontend Developer, AI/ML Specialist"
                  className="w-full rounded-md border border-zinc-200 bg-zinc-50 text-zinc-950 placeholder-zinc-400 py-2 px-3 text-xs focus:border-zinc-600 outline-none font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Custom Invitation Message
                </label>
                <textarea
                  rows={3}
                  value={inviteMessage}
                  onChange={(e) => setInviteMessage(e.target.value)}
                  className="w-full rounded-md border border-zinc-200 bg-zinc-50 text-zinc-950 placeholder-zinc-400 p-2.5 text-xs focus:border-zinc-600 outline-none"
                  required
                />
              </div>

              <div className="pt-3 border-t border-zinc-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setInviteModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-md text-xs font-semibold text-zinc-700 hover:bg-zinc-200 border border-zinc-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSendingInvite}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-zinc-100 hover:bg-white disabled:bg-zinc-100 text-zinc-950 disabled:text-zinc-500 font-semibold text-xs rounded-md transition-colors"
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
