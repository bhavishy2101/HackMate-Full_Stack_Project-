// ============================================================
// CREATE TEAM PAGE COMPONENT
// Features:
// - Validated team creation form
// - Dropdown of approved hackathons with team size constraints
// - Required skills input
// - Dynamic open positions builder (Role + skill needed)
// - Backend automatically establishes a team group chat conversation
// - Immediate redirection to the new /teams/:id workspace
// ============================================================
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Plus, X, Users, ArrowRight } from 'lucide-react';
import { teamsAPI, hackathonsAPI } from '../services/api';
import useDocumentTitle from '../hooks/useDocumentTitle';
import ValidatedInput from '../components/forms/ValidatedInput';
import ErrorBanner from '../components/common/ErrorBanner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError } from '../utils/helpers';

export const CreateTeam = () => {
  useDocumentTitle('Create a Team');

  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  // Pre-selected hackathon query param if user clicked "Create Team" from event page
  const queryHackathonId = new URLSearchParams(location.search).get('hackathonId') || '';

  const [hackathons, setHackathons] = useState([]);
  const [loadingHackathons, setLoadingHackathons] = useState(true);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    hackathonId: queryHackathonId,
    minSize: 2,
    maxSize: 4,
    requiredSkillsStr: '',
  });

  const [openPositions, setOpenPositions] = useState([
    { role: 'Frontend Developer', skillRequired: 'React, Tailwind' },
    { role: 'Backend Developer', skillRequired: 'Node.js, Express, MongoDB' },
  ]);

  const [newRole, setNewRole] = useState('');
  const [newSkill, setNewSkill] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Fetch approved hackathons for selector
  useEffect(() => {
    const fetchHackathons = async () => {
      try {
        const res = await hackathonsAPI.getAll({ limit: 50, eventStatus: 'Upcoming' });
        const list = res.data.data.hackathons || [];
        setHackathons(list);
        if (!formData.hackathonId && list.length > 0) {
          setFormData((prev) => ({ ...prev, hackathonId: list[0]._id }));
        }
      } catch (err) {
        console.error('Failed to load hackathons:', err);
      } finally {
        setLoadingHackathons(false);
      }
    };
    fetchHackathons();
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleAddPosition = () => {
    if (!newRole.trim()) {
      showError('Please enter a role title for the open position.');
      return;
    }
    setOpenPositions((prev) => [
      ...prev,
      { role: newRole.trim(), skillRequired: newSkill.trim(), isFilled: false },
    ]);
    setNewRole('');
    setNewSkill('');
  };

  const handleRemovePosition = (indexToRemove) => {
    setOpenPositions((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.name.trim() || !formData.description.trim() || !formData.hackathonId) {
      setFormError('Please fill in team name, description, and select a target hackathon.');
      return;
    }

    const minVal = Number(formData.minSize);
    const maxVal = Number(formData.maxSize);
    if (!Number.isFinite(maxVal) || maxVal < 2) {
      setFormError('Maximum team size must be at least 2 members.');
      return;
    }
    if (Number.isFinite(minVal) && maxVal < minVal) {
      setFormError('Maximum team size cannot be less than minimum team size.');
      return;
    }

    setIsSubmitting(true);
    try {
      const parsedSkills = formData.requiredSkillsStr
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        hackathonId: formData.hackathonId,
        minSize: Number(formData.minSize),
        maxSize: Number(formData.maxSize),
        requiredSkills: parsedSkills,
        openPositions: openPositions.map((pos) => ({
          role: pos.role,
          skillRequired: pos.skillRequired,
          isFilled: false,
        })),
      };

      const res = await teamsAPI.create(payload);
      const newTeam = res.data.data.team;
      showSuccess(`Team "${newTeam.name}" registered successfully!`);
      navigate(`/teams/${newTeam._id}`);
    } catch (err) {
      setFormError(extractApiError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (user?.role === 'admin') {
    return (
      <div className="max-w-xl mx-auto py-12">
        <div className="pro-card rounded-xl p-8 text-center space-y-4">
          <h1 className="text-xl font-display font-bold text-zinc-950">Admin Accounts Cannot Create Teams</h1>
          <p className="text-sm text-zinc-500">
            Team creation is reserved for participants. As an administrator, you can moderate hackathons, inspect teams, or message users and teams directly.
          </p>
          <button
            type="button"
            onClick={() => navigate('/admin')}
            className="px-4 py-2 rounded-md bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-semibold transition-colors"
          >
            Back to Admin Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="pro-card rounded-xl p-6 sm:p-10 space-y-6">
        <div>
          <span className="text-xs font-mono font-semibold text-zinc-950">
            Team Builder
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-zinc-950 tracking-tight mt-1">
            Create a New Hackathon Team
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Set up your team profile, define the open roles you are recruiting for, and auto-generate your team chat room.
          </p>
        </div>

        {formError && <ErrorBanner message={formError} />}

        <form onSubmit={handleSubmit} className="space-y-6">
          <ValidatedInput
            label="Team Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g. Neural Ninjas, CodeCrafters, Zero2One"
            required
          />

          <div>
            <label className="block text-xs font-semibold text-zinc-400 mb-1.5">
              Target Hackathon <span className="text-zinc-900">*</span>
            </label>
            {loadingHackathons ? (
              <p className="text-xs font-mono text-zinc-500">Loading approved events...</p>
            ) : (
              <select
                name="hackathonId"
                value={formData.hackathonId}
                onChange={handleChange}
                className="w-full rounded-md border border-zinc-200 bg-zinc-50 text-zinc-950 py-2.5 px-3.5 text-sm font-mono focus:border-zinc-600 outline-none"
                required
              >
                {hackathons.map((h) => (
                  <option key={h._id} value={h._id} className="bg-white text-zinc-950">
                    {h.title} ({h.mode}) - Ends registration {new Date(h.registrationDeadline).toLocaleDateString()}
                  </option>
                ))}
              </select>
            )}
          </div>

          <ValidatedInput
            label="Project Idea & Team Pitch"
            name="description"
            type="textarea"
            rows={4}
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe what problem your team aims to solve, the architecture or tech stack you plan to use, and what kind of teammates you want..."
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ValidatedInput
              label="Min Team Members"
              name="minSize"
              type="number"
              value={formData.minSize}
              onChange={handleChange}
              required
            />
            <ValidatedInput
              label="Max Team Members"
              name="maxSize"
              type="number"
              value={formData.maxSize}
              onChange={handleChange}
              required
            />
          </div>

          <ValidatedInput
            label="Required Technical Skills (Comma-separated)"
            name="requiredSkillsStr"
            value={formData.requiredSkillsStr}
            onChange={handleChange}
            placeholder="e.g. React, Node.js, Python, TensorFlow, Figma, Docker"
            helperText="Our Smart Matching Engine uses these skills to recommend best-fit candidates."
          />

          {/* ── Open Positions Slot Builder ───────────────────── */}
          <div className="space-y-3 pt-4 border-t border-zinc-200">
            <div>
              <label className="block text-xs font-bold text-zinc-700 tracking-normal">
                Define Open Role Slots
              </label>
              <p className="text-xs text-zinc-400 mt-0.5">
                Specify the exact roles applicants can apply for on the Recruitment Board.
              </p>
            </div>

            {/* Position inputs row */}
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                placeholder="Role (e.g. UI/UX Designer, AI Specialist)"
                className="flex-1 rounded-md border border-zinc-200 bg-zinc-50 text-zinc-950 placeholder-zinc-400 font-mono py-2 px-3 text-sm focus:border-zinc-600 outline-none"
              />
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="Target skills (e.g. Figma, Mobile UI)"
                className="flex-1 rounded-md border border-zinc-200 bg-zinc-50 text-zinc-950 placeholder-zinc-400 font-mono py-2 px-3 text-sm focus:border-zinc-600 outline-none"
              />
              <button
                type="button"
                onClick={handleAddPosition}
                className="px-4 py-2 bg-zinc-100 text-zinc-950 hover:bg-zinc-100 border border-zinc-300 text-xs font-semibold rounded-md transition-colors whitespace-nowrap flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Role Slot
              </button>
            </div>

            {/* List of defined positions */}
            <div className="space-y-2 pt-2">
              {openPositions.map((pos, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-md bg-zinc-50 border border-zinc-200 text-xs"
                >
                  <div>
                    <strong className="text-zinc-950 block font-semibold">{pos.role}</strong>
                    {pos.skillRequired && (
                      <span className="text-zinc-400 font-mono">Skills: {pos.skillRequired}</span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemovePosition(idx)}
                    className="text-zinc-900 hover:text-zinc-900 p-1"
                    title="Remove position"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 px-6 bg-zinc-100 hover:bg-white disabled:bg-zinc-100 text-zinc-950 disabled:text-zinc-500 font-semibold text-sm rounded-md transition-all flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-zinc-400 border-t-transparent rounded-full animate-spin"></div>
                <span>Registering Team...</span>
              </>
            ) : (
              <>
                <Users className="w-4 h-4" />
                <span>Create Team &amp; Launch Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateTeam;

