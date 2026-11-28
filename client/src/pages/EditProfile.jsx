// ============================================================
// EDIT PROFILE PAGE COMPONENT
// Features:
// - Cloudinary avatar image upload via Multer memory buffer
// - Name, college, course/degree, bio, location editor
// - Availability state and lookingForTeam toggle
// - Interactive SkillSelector with proficiency level support
// - Preferred roles selector (multi-select badges)
// - Verified social links editor (GitHub, LinkedIn, Portfolio)
// - Danger zone: account deletion confirmation modal
// ============================================================
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, AlertTriangle } from 'lucide-react';
import { usersAPI } from '../services/api';
import useDocumentTitle from '../hooks/useDocumentTitle';
import ValidatedInput from '../components/forms/ValidatedInput';
import SkillSelector from '../components/forms/SkillSelector';
import FileUploadDropzone from '../components/forms/FileUploadDropzone';
import ErrorBanner from '../components/common/ErrorBanner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError } from '../utils/helpers';

const ROLE_OPTIONS = [
  'Frontend',
  'Backend',
  'Full Stack',
  'UI/UX Designer',
  'AI/ML Engineer',
  'Mobile Dev',
  'DevOps',
  'Product/Pitch',
];

export const EditProfile = () => {
  useDocumentTitle('Edit Profile');

  const { user, checkAuth, logout } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    college: user?.college || '',
    courseOrRole: user?.courseOrRole || '',
    bio: user?.bio || '',
    city: user?.location?.city || '',
    state: user?.location?.state || '',
    experienceLevel: user?.experienceLevel || 'Beginner',
    availability: user?.availability || 'Available',
    lookingForTeam: user?.lookingForTeam ?? true,
    github: user?.links?.github || '',
    linkedin: user?.links?.linkedin || '',
    portfolio: user?.links?.portfolio || '',
  });

  const [skills, setSkills] = useState(user?.skills || []);
  const [preferredRoles, setPreferredRoles] = useState(user?.preferredRoles || []);
  const [avatarFile, setAvatarFile] = useState(null);

  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const toggleRole = (role) => {
    setPreferredRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setIsSaving(true);

    try {
      const data = new FormData();
      data.append('name', formData.name.trim());
      data.append('college', formData.college.trim());
      data.append('courseOrRole', formData.courseOrRole.trim());
      data.append('bio', formData.bio.trim());
      data.append('experienceLevel', formData.experienceLevel);
      data.append('availability', formData.availability);
      data.append('lookingForTeam', formData.lookingForTeam);

      data.append(
        'location',
        JSON.stringify({ city: formData.city.trim(), state: formData.state.trim() })
      );

      data.append('skills', JSON.stringify(skills));
      data.append('preferredRoles', JSON.stringify(preferredRoles));

      data.append(
        'links',
        JSON.stringify({
          github: formData.github.trim(),
          linkedin: formData.linkedin.trim(),
          portfolio: formData.portfolio.trim(),
        })
      );

      if (avatarFile) {
        data.append('avatar', avatarFile);
      }

      await usersAPI.updateProfile(data);
      await checkAuth(); // Refresh auth state
      showSuccess('Profile updated successfully!');
      navigate(`/profile/${user._id}`);
    } catch (err) {
      setFormError(extractApiError(err));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await usersAPI.deleteAccount();
      await logout();
      showSuccess('Account deleted.');
      navigate('/');
    } catch (err) {
      showError(extractApiError(err));
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="pro-card rounded-xl p-6 sm:p-10 space-y-6">
        <div>
          <span className="text-xs font-mono font-semibold text-orange-400">
            Account &amp; Teammate Card
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-zinc-100 tracking-tight mt-1">
            Edit Profile &amp; Technical Skills
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Keep your skills and availability updated so team leaders can discover you through Smart Matching.
          </p>
        </div>

        {formError && <ErrorBanner message={formError} />}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Avatar Upload Dropzone */}
          <FileUploadDropzone
            label="Profile Picture / Avatar"
            file={avatarFile}
            previewUrl={user?.avatarUrl}
            onFileSelect={setAvatarFile}
            onFileRemove={() => setAvatarFile(null)}
            aspectRatio="aspect-square"
            helper="Recommended: Square image up to 5MB (JPG, PNG, WebP)"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ValidatedInput
              label="Full Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
            <ValidatedInput
              label="College / Institution"
              name="college"
              value={formData.college}
              onChange={handleChange}
              placeholder="e.g. IIT Bombay / NIT Rourkela"
            />
          </div>

          <ValidatedInput
            label="Degree / Year / Field"
            name="courseOrRole"
            value={formData.courseOrRole}
            onChange={handleChange}
            placeholder="e.g. B.Tech Computer Science, 3rd Year"
          />

          <ValidatedInput
            label="Short Bio / Pitch"
            name="bio"
            type="textarea"
            rows={3}
            value={formData.bio}
            onChange={handleChange}
            placeholder="Introduce yourself, your coding interests, hackathon goals, and what you build..."
          />

          {/* Location */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ValidatedInput
              label="City"
              name="city"
              value={formData.city}
              onChange={handleChange}
              placeholder="e.g. Mumbai, Bangalore, Delhi"
            />
            <ValidatedInput
              label="State / Region"
              name="state"
              value={formData.state}
              onChange={handleChange}
              placeholder="e.g. Maharashtra, Karnataka"
            />
          </div>

          {/* Availability & Experience */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ValidatedInput
              label="Availability Status"
              name="availability"
              type="select"
              value={formData.availability}
              onChange={handleChange}
              options={['Available', 'Busy', 'In a Team']}
            />
            <ValidatedInput
              label="Experience Level"
              name="experienceLevel"
              type="select"
              value={formData.experienceLevel}
              onChange={handleChange}
              options={[
                'Beginner',
                '1-2 Hackathons',
                '3-5 Hackathons',
                '5+ Hackathons / Winner',
              ]}
            />
          </div>

          {/* Looking for Team checkbox */}
          <div className="flex items-center gap-2 p-3 bg-zinc-950 rounded-md">
            <input
              id="lookingForTeam"
              name="lookingForTeam"
              type="checkbox"
              checked={formData.lookingForTeam}
              onChange={handleChange}
              className="w-4 h-4 accent-orange-500 rounded border-zinc-700"
            />
            <label htmlFor="lookingForTeam" className="text-xs font-semibold text-zinc-300 cursor-pointer">
              Actively looking for a hackathon team (Enables Smart Match recommendations)
            </label>
          </div>

          {/* Skills Selector */}
          <SkillSelector skills={skills} onChange={setSkills} />

          {/* Preferred Roles Checkboxes */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-zinc-300 tracking-normal">
              Preferred Team Roles (Select all that apply)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {ROLE_OPTIONS.map((role) => {
                const isSelected = preferredRoles.includes(role);
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => toggleRole(role)}
                    className={`py-2 px-3 rounded-md text-xs font-semibold border transition-all text-left flex items-center justify-between ${
                      isSelected
                        ? 'bg-orange-500/10 border-orange-500/40 text-orange-400 shadow-sm'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    <span>{role}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-orange-400" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Social Links */}
          <div className="space-y-4 pt-4 border-t border-zinc-800/70">
            <h3 className="text-xs font-bold text-zinc-300 tracking-normal">
              Portfolio & Social Links
            </h3>
            <ValidatedInput
              label="GitHub URL"
              name="github"
              type="url"
              value={formData.github}
              onChange={handleChange}
              placeholder="https://github.com/username"
            />
            <ValidatedInput
              label="LinkedIn URL"
              name="linkedin"
              type="url"
              value={formData.linkedin}
              onChange={handleChange}
              placeholder="https://linkedin.com/in/username"
            />
            <ValidatedInput
              label="Personal Website / Portfolio URL"
              name="portfolio"
              type="url"
              value={formData.portfolio}
              onChange={handleChange}
              placeholder="https://yourportfolio.dev"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSaving}
            className="w-full py-3 px-6 bg-zinc-100 hover:bg-white disabled:bg-zinc-800 text-zinc-950 disabled:text-zinc-500 font-semibold text-sm rounded-md transition-all flex items-center justify-center gap-2 mt-8"
          >
            {isSaving ? (
              <>
                <div className="w-4 h-4 border-2 border-zinc-400 border-t-transparent rounded-full animate-spin"></div>
                <span>Saving Profile...</span>
              </>
            ) : (
              <span>Save Changes</span>
            )}
          </button>
        </form>

        {/* ── Danger Zone ────────────────────────────────────── */}
        <div className="pt-8 mt-8 border-t border-zinc-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-md bg-rose-500/10 border border-rose-800/50">
            <div>
              <h4 className="font-bold text-sm text-rose-300">Delete Account</h4>
              <p className="text-xs text-rose-400/80 mt-0.5">
                Permanently delete your profile and remove yourself from team rosters.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDeleteModalOpen(true)}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs rounded-md transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              Delete Account
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="pro-card rounded-xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-display font-bold text-zinc-100">Confirm Deletion</h3>
            <p className="text-xs text-zinc-400">
              Are you sure you want to delete your HackMate account? This action cannot be undone.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold text-xs rounded-md border border-zinc-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs rounded-md"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditProfile;

