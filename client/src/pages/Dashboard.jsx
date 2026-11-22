// ============================================================
// DASHBOARD PAGE COMPONENT
// Personalized hub for signed-in participants.
// Features:
// - User profile banner with quick stats
// - Top Smart-Matched Teams powered by the Matching Engine
// - My Active Teams with member rosters and workspace links
// - My Submitted Applications tracker with live statuses
// - Incoming Invitations with 1-click Accept / Decline
// - Strict professional UI: clean edges, subtle border radius, Lucide icons, no emojis
// ============================================================
import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  FileText,
  Mail,
  Bookmark,
  Sparkles,
  Plus,
  Settings,
  Compass,
  Check,
  X,
  ArrowRight,
  Shield,
  Layers,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { teamsAPI, applicationsAPI, invitationsAPI, matchingAPI } from '../services/api';
import TeamCard from '../components/cards/TeamCard';
import MatchScoreBadge from '../components/cards/MatchScoreBadge';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import ErrorBanner from '../components/common/ErrorBanner';
import { getInitials, getStatusColor, extractApiError } from '../utils/helpers';

export const Dashboard = () => {
  useDocumentTitle('My Dashboard | HackMate');

  const { user } = useAuth();
  const { showSuccess, showError } = useToast();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [smartTeams, setSmartTeams] = useState([]);
  const [myTeams, setMyTeams] = useState([]);
  const [sentApplications, setSentApplications] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [processingInvId, setProcessingInvId] = useState(null);

  const fetchDashboardData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError('');

    try {
      const currentUserId = user._id || user.id;

      const [teamsRes, appsRes, invRes, matchRes] = await Promise.all([
        teamsAPI.getAll({ limit: 50 }),
        applicationsAPI.getMy(),
        invitationsAPI.getMy(),
        matchingAPI.getTeamsForUser(),
      ]);

      // Filter teams where user is leader or member
      const allTeams = teamsRes?.data?.data?.teams || [];
      const userTeams = allTeams.filter((t) => {
        const leaderId = t.leaderId?._id || t.leaderId;
        const isLeader = leaderId === currentUserId;
        const isMember = (t.memberIds || []).some(
          (m) => (m?._id || m) === currentUserId
        );
        return isLeader || isMember;
      });
      setMyTeams(userTeams);

      // Sent applications
      const apps = appsRes?.data?.data?.sentApplications || [];
      setSentApplications(apps);

      // Incoming invitations
      const invs = invRes?.data?.data?.received || [];
      setInvitations(invs);

      // Normalized smart matching results
      const rawMatches = matchRes?.data?.data?.matches || [];
      const normalizedMatches = rawMatches.map((m) => {
        const teamObj = m.team || m;
        return {
          team: teamObj,
          matchPercentage: m.matchPercentage ?? m.matchScore ?? teamObj.matchScore ?? 0,
          breakdown: m.breakdown || null,
          explanation: m.explanation || [],
        };
      });
      setSmartTeams(normalizedMatches);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleRespondInvitation = async (invId, status) => {
    setProcessingInvId(invId);
    try {
      await invitationsAPI.respond(invId, { status });
      showSuccess(`Invitation ${status.toLowerCase()} successfully`);
      fetchDashboardData();
    } catch (err) {
      showError(extractApiError(err));
    } finally {
      setProcessingInvId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton type="stat" count={4} />
        <LoadingSkeleton type="card" count={3} />
      </div>
    );
  }

  const currentUserId = user?._id || user?.id;
  const pendingInvitations = invitations.filter(
    (i) => (i.status || '').toLowerCase() === 'pending'
  );

  return (
    <div className="space-y-8">
      {/* ── User Greeting Header ──────────────────────────────── */}
      <section className="bg-slate-900 border border-slate-800 rounded-lg p-6 sm:p-8 text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          {user?.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.name || 'User'}
              className="w-14 h-14 rounded-lg object-cover border border-slate-700 shadow-sm"
            />
          ) : (
            <div className="w-14 h-14 rounded-lg bg-indigo-600 text-white font-bold text-xl flex items-center justify-center border border-indigo-500 shadow-sm">
              {getInitials(user?.name || 'User')}
            </div>
          )}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                Welcome back, {user?.name || 'Participant'}
              </h1>
              {user?.availability && (
                <span className="px-2 py-0.5 rounded text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                  {user.availability}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {user?.courseOrRole ? `${user.courseOrRole} • ` : ''}
              {user?.college || 'Registered Participant'}
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/edit-profile"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-md border border-slate-700 transition-colors"
          >
            <Settings className="w-3.5 h-3.5" />
            Edit Profile
          </Link>
          <Link
            to="/create-team"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-md shadow-sm transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Create Team
          </Link>
          <Link
            to="/find-teammates"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-md border border-slate-700 transition-colors"
          >
            <Compass className="w-3.5 h-3.5" />
            Smart Matches
          </Link>
        </div>
      </section>

      {error && <ErrorBanner message={error} onRetry={fetchDashboardData} />}

      {/* ── Summary Stats Row ─────────────────────────────────── */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-4" aria-label="Quick statistics">
        <div className="p-4 bg-white rounded-lg border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">
              My Teams
            </span>
            <Shield className="w-4 h-4 text-indigo-600" />
          </div>
          <span className="text-2xl font-bold text-slate-900">{myTeams.length}</span>
        </div>

        <div className="p-4 bg-white rounded-lg border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Applications
            </span>
            <FileText className="w-4 h-4 text-indigo-600" />
          </div>
          <span className="text-2xl font-bold text-slate-900">{sentApplications.length}</span>
        </div>

        <div className="p-4 bg-white rounded-lg border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Team Invites
            </span>
            <Mail className="w-4 h-4 text-emerald-600" />
          </div>
          <span className="text-2xl font-bold text-slate-900">{pendingInvitations.length}</span>
        </div>

        <div className="p-4 bg-white rounded-lg border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Bookmarks
            </span>
            <Bookmark className="w-4 h-4 text-amber-600" />
          </div>
          <span className="text-2xl font-bold text-slate-900">
            {user?.interestedHackathons?.length || 0}
          </span>
        </div>
      </section>

      {/* ── Section 1: Top Smart-Matched Teams ───────────────── */}
      {smartTeams.length > 0 && (
        <section className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                Recommended For You
              </div>
              <h2 className="text-lg font-bold text-slate-900 mt-1">
                Top Smart-Matched Teams Looking For Your Skills
              </h2>
            </div>
            <Link
              to="/recruitment"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
            >
              Browse all open teams
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {smartTeams.slice(0, 3).map((match) => {
              const team = match.team || {};
              const teamId = team._id || team.id;
              const hackathonTitle =
                team.hackathonId?.title || team.hackathonTitle || 'Hackathon Event';

              return (
                <div
                  key={teamId}
                  className="rounded-lg border border-slate-200 p-4 bg-slate-50/50 flex flex-col justify-between space-y-4 hover:border-slate-300 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        to={`/teams/${teamId}`}
                        className="font-bold text-sm text-slate-900 hover:text-indigo-600 line-clamp-1"
                      >
                        {team.name}
                      </Link>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Recruiting
                      </span>
                    </div>

                    <p className="text-xs text-indigo-600 font-medium line-clamp-1">
                      {hackathonTitle}
                    </p>

                    <MatchScoreBadge
                      score={match.matchPercentage}
                      breakdown={match.breakdown}
                      explanation={match.explanation}
                    />
                  </div>

                  <Link
                    to={`/teams/${teamId}`}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-md shadow-sm transition-colors"
                  >
                    View Team & Apply
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── Section 2: My Teams ──────────────────────────────── */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600" />
            My Active Teams ({myTeams.length})
          </h2>
          <Link
            to="/create-team"
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Create New Team
          </Link>
        </div>

        {myTeams.length === 0 ? (
          <EmptyState
            icon={<Users className="w-8 h-8 text-indigo-600" />}
            title="No active teams yet"
            description="Find an open team through the recruitment board or explore smart matching to participate together."
            actionLabel="Browse Recruitment Board"
            actionLink="/recruitment"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {myTeams.map((team) => (
              <TeamCard key={team._id || team.id} team={team} />
            ))}
          </div>
        )}
      </section>

      {/* ── Section 3: Applications & Invitations Grid ────────── */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Applications Sent */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-600" />
              My Submitted Applications ({sentApplications.length})
            </h2>
            <Link
              to="/recruitment"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              Find More Teams
            </Link>
          </div>

          {sentApplications.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              You have not submitted any team applications yet.
            </div>
          ) : (
            <div className="space-y-2.5">
              {sentApplications.map((app) => {
                const teamId = app.teamId?._id || app.teamId;
                const teamName = app.teamId?.name || 'Hackathon Team';
                const role = app.positionApplied || app.role || 'Member';

                return (
                  <div
                    key={app._id}
                    className="p-3 rounded-md bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
                  >
                    <div>
                      {teamId ? (
                        <Link
                          to={`/teams/${teamId}`}
                          className="font-bold text-xs text-slate-900 hover:text-indigo-600 transition-colors"
                        >
                          {teamName}
                        </Link>
                      ) : (
                        <span className="font-bold text-xs text-slate-900">{teamName}</span>
                      )}
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Applied Role: <strong className="text-slate-700">{role}</strong>
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-semibold ${getStatusColor(
                        app.status
                      )}`}
                    >
                      {app.status || 'Pending'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Incoming Invitations */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Mail className="w-4 h-4 text-emerald-600" />
              Incoming Team Invitations ({invitations.length})
            </h2>
          </div>

          {invitations.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              No pending invitations at this time.
            </div>
          ) : (
            <div className="space-y-2.5">
              {invitations.map((inv) => {
                const teamId = inv.teamId?._id || inv.teamId;
                const teamName = inv.teamId?.name || 'Hackathon Team';
                const senderName = inv.senderId?.name || 'Team Leader';
                const role = inv.roleOffered || 'Member';
                const isPending = (inv.status || '').toLowerCase() === 'pending';
                const isProcessing = processingInvId === inv._id;

                return (
                  <div
                    key={inv._id}
                    className="p-3 rounded-md bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <h3 className="font-bold text-xs text-slate-900">{teamName}</h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Role: <strong className="text-slate-700">{role}</strong> • Offered by {senderName}
                      </p>
                      {inv.message && (
                        <p className="text-[11px] text-slate-600 italic mt-1 bg-white p-1.5 rounded border border-slate-200">
                          "{inv.message}"
                        </p>
                      )}
                    </div>

                    {isPending ? (
                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <button
                          type="button"
                          disabled={isProcessing}
                          onClick={() => handleRespondInvitation(inv._id, 'Accepted')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-xs rounded transition-colors"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Accept
                        </button>
                        <button
                          type="button"
                          disabled={isProcessing}
                          onClick={() => handleRespondInvitation(inv._id, 'Declined')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-200 hover:bg-slate-300 disabled:opacity-50 text-slate-700 font-semibold text-xs rounded transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                          Decline
                        </button>
                      </div>
                    ) : (
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold ${getStatusColor(
                          inv.status
                        )}`}
                      >
                        {inv.status}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
