// ============================================================
// DASHBOARD PAGE COMPONENT - Dark Zinc Design System
// Personalized hub for signed-in participants.
// ============================================================
import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  FileText,
  Mail,
  Bookmark,
  Zap,
  Plus,
  Settings,
  Compass,
  Check,
  X,
  ArrowRight,
  Shield,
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

      const apps = appsRes?.data?.data?.sentApplications || [];
      setSentApplications(apps);

      const invs = invRes?.data?.data?.received || [];
      setInvitations(invs);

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

  const handleToggleTeamStatus = async (team) => {
    const teamId = team._id || team.id;
    const nextStatus = team.status === 'Open' ? 'Closed' : 'Open';
    try {
      await teamsAPI.update(teamId, { status: nextStatus });
      showSuccess(
        nextStatus === 'Closed'
          ? `Ended teammate search for "${team.name}".`
          : `Reopened teammate search for "${team.name}".`
      );
      fetchDashboardData();
    } catch (err) {
      showError(extractApiError(err));
    }
  };

  const createdTeams = myTeams.filter(
    (t) => (t.leaderId?._id || t.leaderId) === user?._id
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton type="stat" count={4} />
        <LoadingSkeleton type="card" count={3} />
      </div>
    );
  }

  const pendingInvitations = invitations.filter(
    (i) => (i.status || '').toLowerCase() === 'pending'
  );

  return (
    <div className="space-y-8">
      {/* ── User Greeting Header ──────────────────────────────── */}
      <section className="pro-card rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          {user?.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.name || 'User'}
              className="w-14 h-14 rounded-lg object-cover border border-zinc-300"
            />
          ) : (
            <div className="w-14 h-14 rounded-lg bg-zinc-100 text-zinc-950 font-mono font-bold text-lg flex items-center justify-center border border-zinc-300">
              {getInitials(user?.name || 'User')}
            </div>
          )}
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-display font-bold tracking-tight text-zinc-950">
                Welcome back, {user?.name || 'Participant'}
              </h1>
              {user?.availability && (
                <span className="px-2 py-0.5 rounded text-xs font-mono font-medium bg-zinc-100 text-zinc-700 border border-zinc-300">
                  {user.availability}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1 font-mono">
              {user?.courseOrRole ? `${user.courseOrRole} · ` : ''}
              {user?.college || 'Registered Participant'}
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/edit-profile"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-zinc-200 text-zinc-800 text-xs font-semibold rounded-md border border-zinc-200 transition-colors"
          >
            <Settings className="w-3.5 h-3.5" />
            Edit Profile
          </Link>
          <Link
            to="/create-team"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-semibold rounded-md transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Create Team
          </Link>
          <Link
            to="/find-teammates"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-zinc-100 hover:bg-zinc-100 text-zinc-950 text-xs font-semibold rounded-md border border-zinc-300 transition-colors"
          >
            <Compass className="w-3.5 h-3.5" />
            Smart Matches
          </Link>
        </div>
      </section>

      {error && <ErrorBanner message={error} onRetry={fetchDashboardData} />}

      {/* ── Summary Stats Row ─────────────────────────────────── */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-4" aria-label="Quick statistics">
        <div className="pro-card p-4 rounded-lg">
          <div className="flex items-center justify-between text-zinc-500 mb-2">
            <span className="text-xs font-mono font-medium">My Teams</span>
            <Shield className="w-4 h-4 text-zinc-950" />
          </div>
          <span className="text-2xl font-display font-bold text-zinc-950">{myTeams.length}</span>
        </div>

        <div className="pro-card p-4 rounded-lg">
          <div className="flex items-center justify-between text-zinc-500 mb-2">
            <span className="text-xs font-mono font-medium">Applications</span>
            <FileText className="w-4 h-4 text-zinc-950" />
          </div>
          <span className="text-2xl font-display font-bold text-zinc-950">{sentApplications.length}</span>
        </div>

        <div className="pro-card p-4 rounded-lg">
          <div className="flex items-center justify-between text-zinc-500 mb-2">
            <span className="text-xs font-mono font-medium">Team Invites</span>
            <Mail className="w-4 h-4 text-zinc-950" />
          </div>
          <span className="text-2xl font-display font-bold text-zinc-950">{pendingInvitations.length}</span>
        </div>

        <div className="pro-card p-4 rounded-lg">
          <div className="flex items-center justify-between text-zinc-500 mb-2">
            <span className="text-xs font-mono font-medium">Bookmarks</span>
            <Bookmark className="w-4 h-4 text-zinc-800" />
          </div>
          <span className="text-2xl font-display font-bold text-zinc-950">
            {user?.interestedHackathons?.length || 0}
          </span>
        </div>
      </section>

      {/* ── Section 1: Top Smart-Matched Teams ───────────────── */}
      {smartTeams.length > 0 && (
        <section className="pro-card rounded-xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-zinc-200">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-mono font-semibold text-zinc-950">
                <Zap className="w-3.5 h-3.5" />
                Recommended for you
              </div>
              <h2 className="text-lg font-display font-bold text-zinc-950 mt-1">
                Top Smart-Matched Teams Looking For Your Skills
              </h2>
            </div>
            <Link
              to="/recruitment"
              className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-zinc-950 hover:text-zinc-700 transition-colors"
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
                  className="rounded-lg border border-zinc-200 p-4 bg-zinc-50 flex flex-col justify-between space-y-4 hover:border-zinc-400 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        to={`/teams/${teamId}`}
                        className="font-bold text-sm text-zinc-950 hover:text-zinc-700 line-clamp-1 transition-colors"
                      >
                        {team.name}
                      </Link>
                      <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-zinc-100 text-zinc-950 border border-zinc-300">
                        Recruiting
                      </span>
                    </div>

                    <p className="text-xs font-mono text-zinc-950 line-clamp-1">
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
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-semibold rounded-md transition-colors"
                  >
                    View Team &amp; Apply
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── Section 2A: My Created Teams (Leader Controls) ───── */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-display font-bold text-zinc-950 flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-700" />
            My Teams ({createdTeams.length})
          </h2>
          <Link
            to="/create-team"
            className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-indigo-700 hover:text-indigo-900 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Create New Team
          </Link>
        </div>

        {createdTeams.length === 0 ? (
          <EmptyState
            icon={<Users className="w-6 h-6 text-zinc-400" />}
            title="You haven't created a team yet"
            description="Create a team for an upcoming hackathon to recruit teammates with matching skills."
            actionLabel="Create a Team"
            actionLink="/create-team"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {createdTeams.map((team) => {
              const teamId = team._id || team.id;
              const hackathonTitle = team.hackathonId?.title || 'Hackathon Event';
              const memberCount = team.memberIds?.length || 1;
              const maxSize = team.maxSize || 4;
              const skills = team.requiredSkills || [];
              const isOpen = team.status === 'Open';
              const skillsQuery = encodeURIComponent(skills.slice(0, 3).join(', '));

              return (
                <div
                  key={teamId}
                  className="pro-card rounded-xl p-5 space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          to={`/teams/${teamId}`}
                          className="font-display font-bold text-base text-zinc-950 hover:text-indigo-700 transition-colors"
                        >
                          {team.name}
                        </Link>
                        <p className="text-xs font-mono text-zinc-500 mt-0.5">{hackathonTitle}</p>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold ${
                          isOpen
                            ? 'bg-indigo-700 text-white'
                            : 'bg-zinc-200 text-zinc-700'
                        }`}
                      >
                        {team.status || 'Open'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-600 font-mono">
                      <span>
                        Members: <strong className="text-zinc-950">{memberCount}/{maxSize}</strong>
                      </span>
                      {team.openPositions?.length > 0 && (
                        <span>
                          · Open Roles: <strong className="text-zinc-950">{team.openPositions.filter((p) => !p.isFilled).length}</strong>
                        </span>
                      )}
                    </div>

                    {skills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {skills.slice(0, 4).map((skill, idx) => (
                          <span
                            key={`${teamId}-skill-${idx}`}
                            className="px-2 py-0.5 rounded text-[11px] font-mono bg-indigo-50 text-indigo-700 border border-indigo-200"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-zinc-200 flex flex-wrap items-center gap-2">
                    <Link
                      to={`/teams/${teamId}`}
                      className="px-3 py-1.5 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-100 text-xs font-semibold text-zinc-800 transition-colors"
                    >
                      View Details
                    </Link>

                    {isOpen && (
                      <Link
                        to={skills.length > 0 ? `/find-teammates?skills=${skillsQuery}` : '/find-teammates'}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-semibold transition-colors"
                      >
                        Find Teammates
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={() => handleToggleTeamStatus(team)}
                      className="ml-auto px-3 py-1.5 rounded-lg border border-zinc-300 bg-zinc-50 hover:bg-zinc-200 text-xs font-mono font-semibold text-zinc-800 transition-colors"
                    >
                      {isOpen ? 'End Search' : 'Reopen Search'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ── Section 2: My Teams ──────────────────────────────── */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-display font-bold text-zinc-950 flex items-center gap-2">
            <Users className="w-5 h-5 text-zinc-950" />
            My Active Teams ({myTeams.length})
          </h2>
          <Link
            to="/create-team"
            className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-zinc-950 hover:text-zinc-700 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Create New Team
          </Link>
        </div>

        {myTeams.length === 0 ? (
          <EmptyState
            icon={<Users className="w-6 h-6 text-zinc-400" />}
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
        <div className="pro-card rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-200">
            <h2 className="text-sm font-display font-bold text-zinc-950 flex items-center gap-2">
              <FileText className="w-4 h-4 text-zinc-950" />
              My Submitted Applications ({sentApplications.length})
            </h2>
            <Link
              to="/recruitment"
              className="text-xs font-mono font-semibold text-zinc-950 hover:text-zinc-700 transition-colors"
            >
              Find More Teams
            </Link>
          </div>

          {sentApplications.length === 0 ? (
            <div className="py-8 text-center text-xs font-mono text-zinc-500">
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
                    className="p-3 rounded-md bg-zinc-50 border border-zinc-200 flex items-center justify-between gap-3"
                  >
                    <div>
                      {teamId ? (
                        <Link
                          to={`/teams/${teamId}`}
                          className="font-bold text-xs text-zinc-950 hover:text-zinc-700 transition-colors"
                        >
                          {teamName}
                        </Link>
                      ) : (
                        <span className="font-bold text-xs text-zinc-950">{teamName}</span>
                      )}
                      <p className="text-[11px] font-mono text-zinc-500 mt-0.5">
                        Applied Role: <strong className="text-zinc-700">{role}</strong>
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-mono font-semibold ${getStatusColor(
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
        <div className="pro-card rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-200">
            <h2 className="text-sm font-display font-bold text-zinc-950 flex items-center gap-2">
              <Mail className="w-4 h-4 text-zinc-950" />
              Incoming Team Invitations ({invitations.length})
            </h2>
          </div>

          {invitations.length === 0 ? (
            <div className="py-8 text-center text-xs font-mono text-zinc-500">
              No pending invitations at this time.
            </div>
          ) : (
            <div className="space-y-2.5">
              {invitations.map((inv) => {
                const teamName = inv.teamId?.name || 'Hackathon Team';
                const senderName = inv.senderId?.name || 'Team Leader';
                const role = inv.roleOffered || 'Member';
                const isPending = (inv.status || '').toLowerCase() === 'pending';
                const isProcessing = processingInvId === inv._id;

                return (
                  <div
                    key={inv._id}
                    className="p-3 rounded-md bg-zinc-50 border border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <h3 className="font-bold text-xs text-zinc-950">{teamName}</h3>
                      <p className="text-[11px] font-mono text-zinc-500 mt-0.5">
                        Role: <strong className="text-zinc-700">{role}</strong> · Offered by {senderName}
                      </p>
                      {inv.message && (
                        <p className="text-[11px] text-zinc-400 italic mt-1.5 bg-white p-2 rounded border border-zinc-200">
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
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-indigo-700 hover:bg-indigo-800 disabled:opacity-50 text-white font-semibold text-xs rounded-md transition-colors"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Accept
                        </button>
                        <button
                          type="button"
                          disabled={isProcessing}
                          onClick={() => handleRespondInvitation(inv._id, 'Declined')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-zinc-100 hover:bg-zinc-200 disabled:opacity-50 text-zinc-700 font-semibold text-xs rounded-md border border-zinc-300 transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                          Decline
                        </button>
                      </div>
                    ) : (
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-mono font-semibold ${getStatusColor(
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
