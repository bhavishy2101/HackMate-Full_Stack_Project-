// ============================================================
// USER PROFILE PAGE COMPONENT
// Features:
// - Public view of participant profiles
// - Avatar with initials fallback and status ring
// - College, degree, experience level, location
// - Skills list with proficiency level badges
// - External verified links (GitHub, LinkedIn, Portfolio)
// - "Send Message" shortcut into authenticated 1-to-1 conversation
// - "Invite to Team" trigger if logged-in user is a team leader
// ============================================================
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MapPin, Settings, MessageSquare, Award, X, Send, Plus } from 'lucide-react';
import { usersAPI, chatAPI, teamsAPI, invitationsAPI } from '../services/api';
import useDocumentTitle from '../hooks/useDocumentTitle';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import ErrorBanner from '../components/common/ErrorBanner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  getInitials,
  getSkillLevelColor,
  getStatusColor,
  extractApiError,
} from '../utils/helpers';

export const UserProfile = () => {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Led teams for invitation modal
  const [ledTeams, setLedTeams] = useState([]);
  const [selectedTeamId, setSelectedTeamId] = useState('');
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteRole, setInviteRole] = useState('');
  const [inviteMessage, setInviteMessage] = useState('');
  const [isSendingInvite, setIsSendingInvite] = useState(false);

  useDocumentTitle(profile ? `${profile.name} | Profile` : 'User Profile');

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await usersAPI.getById(id);
        setProfile(res.data.data.user);

        // If current user is logged in, load teams they lead to allow invitations
        if (currentUser && currentUser._id !== id) {
          const teamRes = await teamsAPI.getAll({ limit: 50 });
          const myTeams = (teamRes.data.data.teams || []).filter(
            (t) => (t.leaderId?._id || t.leaderId) === currentUser._id
          );
          setLedTeams(myTeams);
          if (myTeams.length > 0) setSelectedTeamId(myTeams[0]._id);
        }
      } catch (err) {
        setError(extractApiError(err));
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [id, currentUser]);

  const handleStartChat = async () => {
    if (!currentUser) {
      showError('Please sign in to message this developer.');
      return;
    }
    try {
      await chatAPI.getOrCreate(id);
      navigate('/messages');
    } catch (err) {
      showError(extractApiError(err));
    }
  };

  const handleSendInviteSubmit = async (e) => {
    e.preventDefault();
    setIsSendingInvite(true);
    try {
      await invitationsAPI.send({
        receiverId: id,
        teamId: selectedTeamId,
        roleOffered: inviteRole || 'Team Member',
        message: inviteMessage || `Join our team for the upcoming hackathon!`,
      });
      showSuccess('Invitation sent successfully!');
      setInviteModalOpen(false);
    } catch (err) {
      showError(extractApiError(err));
    } finally {
      setIsSendingInvite(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto py-8">
        <LoadingSkeleton type="detail" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <ErrorBanner message={error || 'User not found'} />
        <div className="text-center mt-6">
          <Link to="/find-teammates" className="text-orange-400 font-bold hover:underline">
            ← Return to Teammate Search
          </Link>
        </div>
      </div>
    );
  }

  const isOwnProfile = currentUser && currentUser._id === profile._id;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* ── Main Profile Card ─────────────────────────────────── */}
      <div className="bg-surface-900 rounded-lg border border-zinc-800/70 p-6 sm:p-10 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-6 border-b border-zinc-800/70">
          <div className="flex items-center gap-5">
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.name}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg object-cover border border-zinc-700"
              />
            ) : (
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg bg-zinc-800 border border-zinc-700 text-orange-400 font-mono font-bold text-2xl flex items-center justify-center">
                {getInitials(profile.name)}
              </div>
            )}
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-100 tracking-tight">
                  {profile.name}
                </h1>
                <span
                  className={`px-2.5 py-0.5 rounded-md text-xs font-bold ${getStatusColor(
                    profile.availability
                  )}`}
                >
                  {profile.availability}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-zinc-400 font-medium">
                {profile.courseOrRole ? `${profile.courseOrRole} • ` : ''}
                {profile.college || 'Participant'}
              </p>
              {profile.location && (
                <p className="text-xs text-zinc-500 mt-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>
                    {typeof profile.location === 'object'
                      ? `${profile.location.city || ''}${profile.location.state ? `, ${profile.location.state}` : ''}`
                      : profile.location}
                  </span>
                </p>
              )}
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center gap-2.5 self-start">
            {isOwnProfile ? (
              <Link
                to="/edit-profile"
                className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs rounded-md shadow-sm transition-colors flex items-center gap-1.5"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Edit My Profile</span>
              </Link>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleStartChat}
                  className="px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 font-semibold text-xs rounded-md border border-zinc-700 transition-colors flex items-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Direct Message</span>
                </button>
                {ledTeams.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setInviteRole(profile.preferredRoles?.[0] || 'Team Member');
                      setInviteMessage(`Hi ${profile.name}, we'd love for you to join our hackathon team!`);
                      setInviteModalOpen(true);
                    }}
                    className="px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs rounded-md shadow-sm transition-colors flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Invite to Team</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {/* Bio statement */}
        {profile.bio && (
          <div>
            <h3 className="text-xs font-bold text-zinc-500 tracking-normal mb-1.5">
              About
            </h3>
            <p className="text-sm text-zinc-300 leading-relaxed italic bg-zinc-950/70 p-4 rounded-md border border-zinc-800/70">
              "{profile.bio}"
            </p>
          </div>
        )}

        {/* Experience Level & Roles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="p-4 rounded-md bg-zinc-950/70 border border-zinc-800/70 space-y-1">
            <span className="text-[10px] font-bold text-zinc-500 tracking-normal block">
              Hackathon Experience
            </span>
            <span className="font-bold text-sm text-zinc-100 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-500" />
              <span>{profile.experienceLevel || 'Beginner'}</span>
            </span>
          </div>

          <div className="p-4 rounded-md bg-zinc-950/70 border border-zinc-800/70 space-y-1">
            <span className="text-[10px] font-bold text-zinc-500 tracking-normal block">
              Preferred Roles
            </span>
            <div className="flex flex-wrap gap-1">
              {(Array.isArray(profile.preferredRoles)
                ? profile.preferredRoles
                : (typeof profile.preferredRoles === 'string' && profile.preferredRoles.trim()
                    ? profile.preferredRoles.split(',').map((r) => r.trim())
                    : (profile.courseOrRole ? [profile.courseOrRole] : []))
              ).map((r, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 rounded-md text-xs font-semibold bg-orange-500/10 text-orange-400"
                >
                  {r}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Technical Skills */}
        {profile.skills?.length > 0 && (
          <div className="space-y-2 pt-2">
            <h3 className="text-xs font-bold text-zinc-500 tracking-normal">
              Technical Stack & Proficiencies
            </h3>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill, idx) => {
                const skillName = typeof skill === 'string' ? skill : (skill?.name || '');
                const skillLevel = typeof skill === 'string' ? 'Intermediate' : (skill?.level || 'Intermediate');
                return (
                  <span
                    key={idx}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold ${getSkillLevelColor(
                      skillLevel
                    )} shadow-sm flex items-center gap-1.5`}
                  >
                    <span>{skillName}</span>
                    <span className="text-[10px] opacity-75 font-normal">({skillLevel})</span>
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {/* Interested Hackathons */}
        {profile.interestedHackathons?.length > 0 && (
          <div className="space-y-2 pt-2">
            <h3 className="text-xs font-bold text-zinc-500 tracking-normal">
              Interested Competitions ({profile.interestedHackathons.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {profile.interestedHackathons.map((h) => (
                <Link
                  key={h._id}
                  to={`/hackathons/${h._id}`}
                  className="p-3 rounded-md border border-zinc-800/70 bg-zinc-950/50 hover:bg-orange-500/10 hover:border-orange-500/20 transition-colors flex items-center justify-between"
                >
                  <span className="font-bold text-xs text-zinc-100 truncate">{h.title}</span>
                  <span className="text-[10px] text-zinc-400">{h.mode}</span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* External Verified Links */}
        <div className="pt-4 border-t border-zinc-800/70 space-y-2">
          <h3 className="text-xs font-bold text-zinc-500 tracking-normal">
            Verified Profiles & Portfolio
          </h3>
          <div className="flex flex-wrap gap-3">
            {profile.links?.github && (
              <a
                href={profile.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-md text-xs font-mono font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700 transition-colors flex items-center gap-1.5"
              >
                <span>GitHub ↗</span>
              </a>
            )}
            {profile.links?.linkedin && (
              <a
                href={profile.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-md text-xs font-mono font-semibold bg-zinc-100 hover:bg-white text-zinc-950 transition-colors flex items-center gap-1.5"
              >
                <span>LinkedIn ↗</span>
              </a>
            )}
            {profile.links?.portfolio && (
              <a
                href={profile.links.portfolio}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-md text-xs font-mono font-semibold bg-orange-500/10 text-orange-400 border border-orange-500/30 hover:bg-orange-500/20 transition-colors flex items-center gap-1.5"
              >
                <span>Personal Portfolio ↗</span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* ── Team Invitation Modal ────────────────────────────── */}
      {inviteModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-surface-900 rounded-lg max-w-md w-full p-6 sm:p-8 shadow-2xl border border-zinc-800/70 animate-slide-down">
            <div className="flex items-start justify-between mb-4">
              <div>
                <span className="text-xs font-bold text-orange-400 tracking-normal">
                  Invite Candidate
                </span>
                <h3 className="text-xl font-extrabold text-zinc-100 mt-0.5">
                  Invite {profile.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInviteModalOpen(false)}
                className="text-zinc-500 hover:text-zinc-400 p-1"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSendInviteSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Target Team
                </label>
                <select
                  value={selectedTeamId}
                  onChange={(e) => setSelectedTeamId(e.target.value)}
                  className="w-full rounded-md border border-zinc-800 py-2.5 px-3 text-sm focus:border-zinc-600 outline-none bg-surface-950 text-zinc-100 font-mono"
                >
                  {ledTeams.map((t) => (
                    <option key={t._id} value={t._id} className="bg-zinc-900">
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Offered Role Slot
                </label>
                <input
                  type="text"
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  placeholder="e.g. Frontend Developer, AI Specialist"
                  className="w-full rounded-md border border-zinc-800 bg-surface-950 text-zinc-100 placeholder-zinc-600 py-2.5 px-3 text-sm focus:border-zinc-600 outline-none font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Invitation Message
                </label>
                <textarea
                  rows={3}
                  value={inviteMessage}
                  onChange={(e) => setInviteMessage(e.target.value)}
                  className="w-full rounded-md border border-zinc-800 bg-surface-950 text-zinc-100 placeholder-zinc-600 p-3 text-sm focus:border-zinc-600 outline-none"
                  required
                />
              </div>

              <div className="pt-3 border-t border-zinc-800/70 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setInviteModalOpen(false)}
                  className="px-4 py-2 rounded-md text-xs font-semibold text-zinc-300 hover:bg-zinc-800 border border-zinc-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSendingInvite}
                  className="px-5 py-2 bg-zinc-100 hover:bg-white disabled:bg-zinc-800 text-zinc-950 disabled:text-zinc-500 font-semibold text-xs rounded-md transition-colors flex items-center gap-1.5"
                >
                  <span>{isSendingInvite ? 'Sending...' : 'Send Invitation'}</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserProfile;

