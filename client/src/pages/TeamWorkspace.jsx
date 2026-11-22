// ============================================================
// TEAM WORKSPACE PAGE COMPONENT
// Features:
// - Comprehensive team view: hackathon details, roster, open positions
// - Member list with profile shortcuts and skill badges
// - Visitor application modal trigger
// - Team Leader Management Panel (resource-based permission):
//   * Review pending applications with 1-click Accept / Reject
//   * View Top Smart Match recommendations for this team
//   * Direct link to Team Chat room
// - Clean edges, subtle border radius, Lucide icons, zero emojis
// ============================================================
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Target,
  MessageSquare,
  Users,
  Check,
  X,
  Send,
  Sparkles,
  Plus,
  ArrowRight,
  Shield,
  ArrowLeft,
  Mail,
} from 'lucide-react';
import { teamsAPI, applicationsAPI, matchingAPI, invitationsAPI } from '../services/api';
import useDocumentTitle from '../hooks/useDocumentTitle';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import ErrorBanner from '../components/common/ErrorBanner';
import MatchScoreBadge from '../components/cards/MatchScoreBadge';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getInitials, getStatusColor, extractApiError } from '../utils/helpers';

export const TeamWorkspace = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [team, setTeam] = useState(null);
  const [applications, setApplications] = useState([]);
  const [smartMatches, setSmartMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Application Modal state for visitors
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [appliedRole, setAppliedRole] = useState('');
  const [pitchMessage, setPitchMessage] = useState('');
  const [isSubmittingApp, setIsSubmittingApp] = useState(false);

  useDocumentTitle(team ? `${team.name} | Team Workspace` : 'Team Workspace');

  const currentUserId = user?._id || user?.id;
  const isLeader = Boolean(user && team && (team.leaderId?._id || team.leaderId) === currentUserId);
  const isMember = Boolean(user && team && team.memberIds?.some((m) => (m._id || m) === currentUserId));

  const fetchTeamData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await teamsAPI.getById(id);
      const teamData = res.data.data.team;
      setTeam(teamData);

      // If team leader, load pending applications and smart recommendations
      if (user && (teamData.leaderId?._id || teamData.leaderId) === currentUserId) {
        const [appRes, matchRes] = await Promise.all([
          applicationsAPI.getMy(),
          matchingAPI.getUsersForTeam(id),
        ]);
        // Filter applications belonging to this team
        const teamApps = (appRes.data.data.receivedApplications || []).filter(
          (a) => (a.teamId?._id || a.teamId) === id
        );
        setApplications(teamApps);
        setSmartMatches(matchRes.data.data.matches || []);
      }
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeamData();
  }, [id, currentUserId]);

  const handleApplicationReview = async (appId, status) => {
    try {
      await applicationsAPI.updateStatus(appId, { status });
      showSuccess(`Application ${status.toLowerCase()} successfully`);
      fetchTeamData();
    } catch (err) {
      showError(extractApiError(err));
    }
  };

  const handleInviteCandidate = async (candidateId, roleName) => {
    try {
      await invitationsAPI.send({
        receiverId: candidateId,
        teamId: id,
        roleOffered: roleName || 'Team Member',
        message: `We would love to have you join ${team.name}! Your skills are an excellent match.`,
      });
      showSuccess('Invitation sent successfully');
    } catch (err) {
      showError(extractApiError(err));
    }
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!pitchMessage.trim()) {
      showError('Please write a message explaining why you want to join.');
      return;
    }
    setIsSubmittingApp(true);
    try {
      await teamsAPI.apply(id, {
        positionApplied: appliedRole || 'Team Member',
        message: pitchMessage.trim(),
      });
      showSuccess('Application submitted to team leader');
      setApplyModalOpen(false);
    } catch (err) {
      showError(extractApiError(err));
    } finally {
      setIsSubmittingApp(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto py-8">
        <LoadingSkeleton type="detail" />
      </div>
    );
  }

  if (error || !team) {
    return (
      <div className="max-w-3xl mx-auto py-12">
        <ErrorBanner message={error || 'Team not found'} />
        <div className="text-center mt-6">
          <Link
            to="/recruitment"
            className="inline-flex items-center gap-1.5 text-indigo-600 font-semibold hover:underline text-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Return to Recruitment Board
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* ── Top Header ───────────────────────────────────────── */}
      <div className="bg-white rounded-lg border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span
                className={`px-2.5 py-0.5 rounded text-xs font-semibold ${getStatusColor(
                  team.status
                )}`}
              >
                {team.status}
              </span>
              {team.hackathonId && (
                <Link
                  to={`/hackathons/${team.hackathonId._id || team.hackathonId}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
                >
                  <Target className="w-3.5 h-3.5" />
                  <span>{team.hackathonId.title || 'Hackathon Details'}</span>
                </Link>
              )}
            </div>

            <h1 className="text-xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              {team.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Led by{' '}
              <strong className="text-slate-800">{team.leaderId?.name || 'Leader'}</strong> •{' '}
              {team.memberIds?.length || 1} of {team.maxSize} members filled
            </p>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center gap-2.5">
            {isMember && (
              <button
                type="button"
                onClick={() => navigate('/messages')}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-md shadow-sm transition-colors inline-flex items-center gap-1.5"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Open Team Chat</span>
              </button>
            )}

            {!isMember && team.status === 'Recruiting' && (
              <button
                type="button"
                onClick={() => {
                  if (!user) {
                    showError('Please sign in or create an account to apply to this team.');
                    navigate('/login', { state: { from: location } });
                    return;
                  }
                  const unfilled = team.openPositions?.find((p) => !p.isFilled);
                  setAppliedRole(unfilled ? unfilled.role : 'Team Member');
                  setApplyModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-md shadow-sm transition-colors"
              >
                <span>Apply to Join Team</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Description & Required Skills */}
        <div className="pt-6 space-y-4">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Project Vision & Pitch
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {team.description}
            </p>
          </div>

          {team.requiredSkills?.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Tech Stack and Target Skills
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {team.requiredSkills.map((s, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded text-xs font-medium border border-slate-200"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Team Roster & Open Positions ─────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Confirmed Roster */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-600" />
              Confirmed Members ({team.memberIds?.length || 1}/{team.maxSize})
            </h2>
          </div>

          <div className="space-y-2.5">
            {team.memberIds?.map((member) => (
              <div
                key={member._id}
                className="flex items-center justify-between p-3 rounded-md bg-slate-50 border border-slate-200"
              >
                <div className="flex items-center gap-3">
                  {member.avatarUrl ? (
                    <img
                      src={member.avatarUrl}
                      alt={member.name}
                      className="w-9 h-9 rounded object-cover"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded bg-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                      {getInitials(member.name)}
                    </div>
                  )}
                  <div>
                    <Link
                      to={`/profile/${member._id}`}
                      className="font-bold text-xs text-slate-900 hover:text-indigo-600 transition-colors block"
                    >
                      {member.name}
                    </Link>
                    <span className="text-[11px] text-slate-500">
                      {member._id === (team.leaderId?._id || team.leaderId)
                        ? 'Team Leader'
                        : 'Team Member'}
                    </span>
                  </div>
                </div>

                <Link
                  to={`/profile/${member._id}`}
                  className="text-xs text-indigo-600 font-semibold hover:underline"
                >
                  Profile
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Open Role Slots */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Target className="w-4 h-4 text-indigo-600" />
              Open Positions ({team.openPositions?.filter((p) => !p.isFilled).length})
            </h2>
          </div>

          <div className="space-y-2.5">
            {team.openPositions?.map((pos, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-md border transition-all ${
                  pos.isFilled
                    ? 'bg-slate-50 border-slate-200 opacity-60'
                    : 'bg-emerald-50/50 border-emerald-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-xs text-slate-900">{pos.role}</h4>
                  <span
                    className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded ${
                      pos.isFilled
                        ? 'bg-slate-200 text-slate-600'
                        : 'bg-emerald-600 text-white'
                    }`}
                  >
                    {pos.isFilled ? 'Filled' : 'Recruiting'}
                  </span>
                </div>
                {pos.skillRequired && (
                  <p className="text-[11px] text-slate-600 mt-1">
                    Ideal Skills: <strong className="text-slate-800">{pos.skillRequired}</strong>
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Leader Panel: Applications & Smart Matches ───────── */}
      {isLeader && (
        <div className="space-y-6 pt-2">
          {/* Pending Applications Review */}
          <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm">
            <h2 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Mail className="w-4 h-4 text-indigo-600" />
              Pending Applications for "{team.name}" ({applications.length})
            </h2>

            {applications.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-2">
                No pending applications currently. Candidate applications will appear here for review.
              </p>
            ) : (
              <div className="space-y-3">
                {applications.map((app) => (
                  <div
                    key={app._id}
                    className="p-4 rounded-md border border-slate-200 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/profile/${app.applicantId?._id}`}
                          className="font-bold text-sm text-slate-900 hover:text-indigo-600"
                        >
                          {app.applicantId?.name}
                        </Link>
                        <span className="text-xs px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-semibold border border-indigo-100">
                          Role: {app.positionApplied}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 italic">"{app.message}"</p>
                      <div className="flex flex-wrap gap-1 pt-1">
                        {app.applicantId?.skills?.map((s, i) => {
                          const skillStr = typeof s === 'string' ? s : (s?.name || '');
                          const levelStr = typeof s === 'object' && s?.level ? ` (${s.level})` : '';
                          return (
                            <span
                              key={i}
                              className="text-[10px] bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-600 font-medium"
                            >
                              {skillStr}{levelStr}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {app.status === 'Pending' ? (
                      <div className="flex items-center gap-2 self-end md:self-center">
                        <button
                          type="button"
                          onClick={() => handleApplicationReview(app._id, 'Accepted')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded shadow-sm transition-colors"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => handleApplicationReview(app._id, 'Rejected')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold text-xs rounded transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                          Decline
                        </button>
                      </div>
                    ) : (
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded ${getStatusColor(
                          app.status
                        )}`}
                      >
                        {app.status}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Smart Match Candidate Recommendations */}
          <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm">
            <div className="mb-4">
              <span className="text-[11px] font-semibold text-indigo-600 uppercase tracking-wider">
                Recommendation Engine
              </span>
              <h2 className="text-base font-bold text-slate-900 mt-0.5 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                Top Candidates for Missing Skills
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Deterministic matching: Skill Complementarity (40%) + Event Interest (25%) + Role Fit (15%) + Location (10%) + Availability (10%)
              </p>
            </div>

            {smartMatches.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-2">
                No active candidates found matching your team criteria at this time.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {smartMatches.map((match) => {
                  const candidate = match.user || match;
                  if (!candidate?._id) return null;
                  return (
                    <div
                      key={candidate._id}
                      className="p-4 rounded-md border border-slate-200 bg-slate-50/50 shadow-sm flex flex-col justify-between space-y-3"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <Link
                            to={`/profile/${candidate._id}`}
                            className="font-bold text-sm text-slate-900 hover:text-indigo-600"
                          >
                            {candidate.name}
                          </Link>
                          <span className="text-xs text-slate-500">
                            {candidate.college || 'Student Developer'}
                          </span>
                        </div>

                        <MatchScoreBadge
                          score={match.matchPercentage ?? match.matchScore ?? 0}
                          breakdown={match.breakdown}
                          explanation={match.explanation}
                        />
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                        <Link
                          to={`/profile/${candidate._id}`}
                          className="text-xs text-slate-600 font-semibold hover:underline"
                        >
                          View Profile
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            handleInviteCandidate(
                              candidate._id,
                              candidate.preferredRoles?.[0] || 'Team Member'
                            )
                          }
                          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded shadow-sm transition-colors"
                        >
                          Send Invitation
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Visitor Application Modal ────────────────────────── */}
      {applyModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-lg w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-start justify-between mb-4">
              <div>
                <span className="text-[11px] font-semibold text-indigo-600 uppercase tracking-wider">
                  Join Team
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                  Apply to {team.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setApplyModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleApplySubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Select Open Position
                </label>
                <select
                  value={appliedRole}
                  onChange={(e) => setAppliedRole(e.target.value)}
                  className="w-full rounded-md border border-slate-200 py-2 px-3 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none bg-white font-medium text-slate-700"
                >
                  {team.openPositions
                    ?.filter((p) => !p.isFilled)
                    .map((p, idx) => (
                      <option key={idx} value={p.role}>
                        {p.role} {p.skillRequired ? `(Needs: ${p.skillRequired})` : ''}
                      </option>
                    ))}
                  <option value="Team Member">General Team Member</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Your Pitch & Experience
                </label>
                <textarea
                  rows={4}
                  value={pitchMessage}
                  onChange={(e) => setPitchMessage(e.target.value)}
                  placeholder="Tell the leader about your skills, past hackathons, and how you will help the team succeed..."
                  className="w-full rounded-md border border-slate-200 p-2.5 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                  required
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setApplyModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-md text-xs font-semibold text-slate-700 hover:bg-slate-100 border border-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingApp}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold text-xs rounded-md shadow-sm transition-colors"
                >
                  <Send className="w-3 h-3" />
                  <span>{isSubmittingApp ? 'Submitting...' : 'Send Application'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamWorkspace;
