// ============================================================
// SUBMIT HACKATHON PAGE COMPONENT
// Features:
// - Validated submission form (Title, Organizer, Dates, Mode, Prize Pool)
// - Multer + Cloudinary streaming banner upload via FileUploadDropzone
// - Submissions start as 'Pending' for participants, 'Approved' for Admins
// - "My Submissions" table showing moderation statuses & rejection reasons
// ============================================================
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Edit2, AlertCircle, X, FileText, Eye, Trash2 } from 'lucide-react';
import { hackathonsAPI } from '../services/api';
import useDocumentTitle from '../hooks/useDocumentTitle';
import ValidatedInput from '../components/forms/ValidatedInput';
import FileUploadDropzone from '../components/forms/FileUploadDropzone';
import ErrorBanner from '../components/common/ErrorBanner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatDate, getStatusColor, extractApiError } from '../utils/helpers';

export const SubmitHackathon = () => {
  useDocumentTitle('Submit a Hackathon');

  const { user } = useAuth();
  const { showSuccess, showError, showInfo } = useToast();

  const [formData, setFormData] = useState({
    title: '',
    organizer: '',
    organizerEmail: '',
    college: '',
    description: '',
    mode: 'Online',
    city: '',
    state: '',
    venue: '',
    startDate: '',
    endDate: '',
    registrationDeadline: '',
    minTeamSize: 1,
    maxTeamSize: 4,
    tags: '',
    prizePool: '₹50,000',
    eligibility: 'Open to all university students',
    officialUrl: '',
  });

  const [editingId, setEditingId] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [bannerFile, setBannerFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [mySubmissions, setMySubmissions] = useState([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(true);

  const fetchMySubmissions = async () => {
    try {
      const res = await hackathonsAPI.getMySubmissions();
      setMySubmissions(res.data.data.hackathons || []);
    } catch (err) {
      console.error('Error fetching submissions:', err);
    } finally {
      setLoadingSubmissions(false);
    }
  };

  useEffect(() => {
    fetchMySubmissions();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear the error for this field as user types or changes value
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (formError) setFormError('');
  };

  const handleStartEdit = (sub) => {
    setEditingId(sub._id);
    setFormData({
      title: sub.title || '',
      organizer: sub.organizer || '',
      organizerEmail: sub.organizerEmail || '',
      college: sub.college || '',
      description: sub.description || '',
      mode: sub.mode || 'Online',
      city: sub.location?.city || '',
      state: sub.location?.state || '',
      venue: sub.location?.venue || '',
      startDate: sub.startDate ? sub.startDate.split('T')[0] : '',
      endDate: sub.endDate ? sub.endDate.split('T')[0] : '',
      registrationDeadline: sub.registrationDeadline ? sub.registrationDeadline.split('T')[0] : '',
      minTeamSize: sub.teamSize?.min || sub.teamSizeMin || 1,
      maxTeamSize: sub.teamSize?.max || sub.teamSizeMax || 4,
      tags: Array.isArray(sub.tags) ? sub.tags.join(', ') : (sub.tags || ''),
      prizePool: sub.prizePool || '₹50,000',
      eligibility: sub.eligibility || 'Open to all university students',
      officialUrl: sub.officialUrl || sub.websiteUrl || '',
    });
    setBannerFile(null);
    setFieldErrors({});
    setFormError('');
    window.scrollTo({ top: 120, behavior: 'smooth' });
    showInfo(`Editing "${sub.title}". Make changes and click Save below.`);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData({
      title: '',
      organizer: '',
      organizerEmail: '',
      college: '',
      description: '',
      mode: 'Online',
      city: '',
      state: '',
      venue: '',
      startDate: '',
      endDate: '',
      registrationDeadline: '',
      minTeamSize: 1,
      maxTeamSize: 4,
      tags: '',
      prizePool: '₹50,000',
      eligibility: 'Open to all university students',
      officialUrl: '',
    });
    setBannerFile(null);
    setFieldErrors({});
    setFormError('');
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;
    try {
      await hackathonsAPI.delete(id);
      showSuccess(`"${title}" deleted successfully.`);
      if (editingId === id) handleCancelEdit();
      fetchMySubmissions();
    } catch (err) {
      showError(extractApiError(err));
    }
  };

  const handleToggleApproval = async (id) => {
    try {
      const res = await hackathonsAPI.toggleApproval(id);
      showSuccess(res.data.message || 'Moderation status updated.');
      fetchMySubmissions();
    } catch (err) {
      showError(extractApiError(err));
    }
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.title?.trim()) {
      errors.title = 'Hackathon title is required';
    }
    if (!formData.organizer?.trim()) {
      errors.organizer = 'Organizer / lead name is required';
    }
    if (!formData.organizerEmail?.trim()) {
      errors.organizerEmail = 'Organizer / lead contact email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.organizerEmail.trim())) {
      errors.organizerEmail = 'Please enter a valid contact email';
    }
    if (!formData.mode) {
      errors.mode = 'Event mode is required';
    }
    if (formData.mode !== 'Online' && !formData.city?.trim()) {
      errors.city = 'City is required for offline or hybrid events';
    }
    if (!formData.startDate) {
      errors.startDate = 'Start date is required';
    }
    if (!formData.endDate) {
      errors.endDate = 'End date is required';
    } else if (formData.startDate && new Date(formData.endDate) < new Date(formData.startDate)) {
      errors.endDate = 'End date cannot be earlier than start date';
    }
    if (!formData.registrationDeadline) {
      errors.registrationDeadline = 'Registration deadline is required';
    } else if (formData.startDate && new Date(formData.registrationDeadline) > new Date(formData.startDate)) {
      errors.registrationDeadline = 'Deadline cannot be after the start date';
    }
    if (!formData.minTeamSize || Number(formData.minTeamSize) < 1) {
      errors.minTeamSize = 'Min team size must be at least 1';
    }
    if (!formData.maxTeamSize || Number(formData.maxTeamSize) < Number(formData.minTeamSize || 1)) {
      errors.maxTeamSize = 'Max team size must be greater than or equal to min team size';
    }
    if (!formData.officialUrl?.trim()) {
      errors.officialUrl = 'Registration or website URL is required';
    } else if (!/^https?:\/\/.+/i.test(formData.officialUrl.trim())) {
      errors.officialUrl = 'Please enter a valid URL (e.g. https://example.com)';
    }
    if (!formData.description?.trim()) {
      errors.description = 'Event description is required';
    } else if (formData.description.trim().length < 20) {
      errors.description = 'Please provide a detailed description (at least 20 characters)';
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const errors = validateForm();
    const errorKeys = Object.keys(errors);

    if (errorKeys.length > 0) {
      setFieldErrors(errors);
      const firstKey = errorKeys[0];
      const count = errorKeys.length;
      const msg = `Please fill in all ${count} required field${count > 1 ? 's' : ''} highlighted in red.`;
      setFormError(msg);
      showError(msg);

      // Smooth scroll to the first invalid field so user immediately sees what is missing
      setTimeout(() => {
        const el = document.getElementById(firstKey) || document.querySelector(`[name="${firstKey}"]`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.focus();
        }
      }, 60);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    try {
      const submissionData = new FormData();
      submissionData.append('title', formData.title.trim());
      submissionData.append('organizer', formData.organizer.trim());
      submissionData.append('organizerEmail', formData.organizerEmail.trim());
      submissionData.append('college', formData.college.trim());
      submissionData.append('description', formData.description.trim());
      submissionData.append('mode', formData.mode);
      submissionData.append('startDate', formData.startDate);
      submissionData.append('endDate', formData.endDate);
      submissionData.append('registrationDeadline', formData.registrationDeadline);
      submissionData.append('prizePool', formData.prizePool.trim());
      submissionData.append('eligibility', formData.eligibility.trim());
      submissionData.append('officialUrl', formData.officialUrl.trim());

      submissionData.append(
        'teamSize',
        JSON.stringify({
          min: Number(formData.minTeamSize),
          max: Number(formData.maxTeamSize),
        })
      );

      submissionData.append(
        'location',
        JSON.stringify({
          city: formData.city.trim(),
          state: formData.state.trim(),
          venue: formData.venue.trim(),
        })
      );

      const parsedTags = formData.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      submissionData.append('tags', JSON.stringify(parsedTags));

      if (bannerFile) {
        submissionData.append('banner', bannerFile);
      }

      let res;
      if (editingId) {
        res = await hackathonsAPI.update(editingId, submissionData);
      } else {
        res = await hackathonsAPI.create(submissionData);
      }

      const successMessage =
        res.data.message ||
        res.data.data?.message ||
        (editingId ? 'Hackathon details updated successfully!' : 'Hackathon submitted and published live!');
      showSuccess(successMessage);

      handleCancelEdit();
      fetchMySubmissions();
    } catch (err) {
      const errorMsg = extractApiError(err);
      setFormError(errorMsg);
      showError(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12">
      {/* ── Submission / Edit Form Card ──────────────────────── */}
      <div className="pro-card rounded-xl p-6 sm:p-10 space-y-6">
        {editingId ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-md bg-zinc-100 border border-zinc-300">
            <div>
              <span className="text-xs font-mono font-semibold text-zinc-950 flex items-center gap-1.5">
                <Edit2 className="w-3.5 h-3.5" />
                <span>Editing Hackathon</span>
              </span>
              <h1 className="text-xl sm:text-2xl font-display font-bold text-zinc-950 tracking-tight mt-0.5">
                Update "{formData.title || 'Selected Hackathon'}"
              </h1>
              <p className="text-xs text-zinc-400 mt-0.5">
                Modify any fields below and click "Save &amp; Update Hackathon" to apply your changes.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCancelEdit}
              className="px-4 py-2 rounded-md border border-zinc-300 text-xs font-semibold text-zinc-700 bg-white hover:bg-zinc-200 cursor-pointer self-start sm:self-auto"
            >
              Cancel Edit
            </button>
          </div>
        ) : (
          <div>
            <span className="text-xs font-mono font-semibold text-zinc-950">
              Event Directory Contribution
            </span>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-zinc-950 tracking-tight mt-1">
              Submit a Hackathon Listing
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1">
              Submit hackathons for teams and solo hackers. Your event will be instantly listed in the directory!
            </p>
          </div>
        )}

        {/* Top Error Alert */}
        {formError && (
          <div className="p-4 rounded-md bg-zinc-100 border border-zinc-300 text-zinc-900 text-sm font-medium flex items-center justify-between gap-3 transition-all">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 text-zinc-900 shrink-0" />
              <div>
                <p className="font-bold text-zinc-900 text-xs">Please Review the Form</p>
                <p className="text-xs text-zinc-900/90 mt-0.5">{formError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setFormError('')}
              className="text-zinc-900 hover:text-zinc-900 p-1 rounded-md"
              title="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Banner Upload */}
          <FileUploadDropzone
            label="Hackathon Poster / Banner Image (Optional)"
            file={bannerFile}
            onFileSelect={setBannerFile}
            onFileRemove={() => setBannerFile(null)}
            aspectRatio="aspect-video"
            helper="Recommended: 1200x630px JPG, PNG or WebP"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ValidatedInput
              label="Hackathon Title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              error={fieldErrors.title}
              placeholder="e.g. Smart India Hackathon 2026"
              required
            />

            <ValidatedInput
              label="Organizer / Team Lead Name"
              name="organizer"
              value={formData.organizer}
              onChange={handleChange}
              error={fieldErrors.organizer}
              placeholder="e.g. Ministry of Education / IEEE Lead"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ValidatedInput
              label="Organizer / Lead Contact Email"
              name="organizerEmail"
              type="email"
              value={formData.organizerEmail}
              onChange={handleChange}
              error={fieldErrors.organizerEmail}
              placeholder="e.g. contact@hackathon.org"
              required
            />

            <ValidatedInput
              label="Host College / University (Optional)"
              name="college"
              value={formData.college}
              onChange={handleChange}
              placeholder="e.g. IIT Bombay / NIT Rourkela"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ValidatedInput
              label="Event Mode"
              name="mode"
              type="select"
              value={formData.mode}
              onChange={handleChange}
              error={fieldErrors.mode}
              options={['Online', 'Offline', 'Hybrid']}
              required
            />
          </div>

          {/* Location fields if Offline or Hybrid */}
          {formData.mode !== 'Online' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-md bg-zinc-50 border border-zinc-200">
              <ValidatedInput
                label="City"
                name="city"
                value={formData.city}
                onChange={handleChange}
                error={fieldErrors.city}
                placeholder="e.g. Mumbai"
                required
              />
              <ValidatedInput
                label="State"
                name="state"
                value={formData.state}
                onChange={handleChange}
                placeholder="e.g. Maharashtra"
              />
              <ValidatedInput
                label="Venue / Campus Building"
                name="venue"
                value={formData.venue}
                onChange={handleChange}
                placeholder="e.g. Convocation Hall"
              />
            </div>
          )}

          {/* Dates Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ValidatedInput
              label="Start Date"
              name="startDate"
              type="date"
              value={formData.startDate}
              onChange={handleChange}
              error={fieldErrors.startDate}
              required
            />
            <ValidatedInput
              label="End Date"
              name="endDate"
              type="date"
              value={formData.endDate}
              onChange={handleChange}
              error={fieldErrors.endDate}
              required
            />
            <ValidatedInput
              label="Registration Deadline"
              name="registrationDeadline"
              type="date"
              value={formData.registrationDeadline}
              onChange={handleChange}
              error={fieldErrors.registrationDeadline}
              required
            />
          </div>

          {/* Team limits & Prize */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ValidatedInput
              label="Min Team Size"
              name="minTeamSize"
              type="number"
              value={formData.minTeamSize}
              onChange={handleChange}
              error={fieldErrors.minTeamSize}
              required
            />
            <ValidatedInput
              label="Max Team Size"
              name="maxTeamSize"
              type="number"
              value={formData.maxTeamSize}
              onChange={handleChange}
              error={fieldErrors.maxTeamSize}
              required
            />
            <ValidatedInput
              label="Prize Pool"
              name="prizePool"
              value={formData.prizePool}
              onChange={handleChange}
              placeholder="e.g. ₹1,00,000+"
            />
          </div>

          <ValidatedInput
            label="Official Registration / Website URL"
            name="officialUrl"
            type="url"
            value={formData.officialUrl}
            onChange={handleChange}
            error={fieldErrors.officialUrl}
            placeholder="https://hackathon.example.com"
            required
          />

          <ValidatedInput
            label="Tags & Tracks (Comma-separated)"
            name="tags"
            value={formData.tags}
            onChange={handleChange}
            placeholder="AI/ML, Web3, FinTech, Healthcare, Open Innovation"
          />

          <ValidatedInput
            label="Eligibility"
            name="eligibility"
            value={formData.eligibility}
            onChange={handleChange}
            placeholder="e.g. Open to all college students across India"
          />

          <ValidatedInput
            label="Event Description & Problem Statements"
            name="description"
            type="textarea"
            rows={5}
            value={formData.description}
            onChange={handleChange}
            error={fieldErrors.description}
            placeholder="Provide a comprehensive summary of tracks, mentorship, evaluation criteria, and timeline..."
            required
          />

          {/* Bottom inline error alert right next to the submit button */}
          {formError && (
            <div className="p-4 rounded-md bg-zinc-100 border border-zinc-300 text-zinc-900 text-sm font-medium flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="w-5 h-5 text-zinc-900 shrink-0" />
                <div>
                  <p className="font-bold text-zinc-900 text-xs">Cannot Submit Yet</p>
                  <p className="text-xs text-zinc-900/90 mt-0.5">{formError}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const firstKey = Object.keys(fieldErrors)[0];
                  if (firstKey) {
                    const el = document.getElementById(firstKey) || document.querySelector(`[name="${firstKey}"]`);
                    if (el) {
                      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      el.focus();
                    }
                  }
                }}
                className="text-xs font-semibold text-zinc-950 hover:text-zinc-700 bg-white border border-zinc-300 px-3 py-1.5 rounded-md shrink-0 self-start sm:self-auto cursor-pointer"
              >
                Jump to first missing field
              </button>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-3 px-6 bg-zinc-100 hover:bg-white disabled:bg-zinc-100 text-zinc-950 disabled:text-zinc-500 font-semibold text-sm rounded-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-zinc-400 border-t-transparent rounded-full animate-spin"></div>
                  <span>{editingId ? 'Saving Changes...' : 'Uploading and Publishing...'}</span>
                </>
              ) : (
                <span>{editingId ? 'Save & Update Hackathon Details' : 'Submit Event Listing'}</span>
              )}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="py-3 px-6 border border-zinc-300 text-zinc-700 hover:bg-zinc-200 font-semibold text-sm rounded-md transition-all cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* ── My Submissions History Table ─────────────────────── */}
      <div className="pro-card rounded-xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-display font-bold text-zinc-950 flex items-center gap-2">
            <FileText className="w-5 h-5 text-zinc-950" />
            <span>My Hackathon Submissions ({mySubmissions.length})</span>
          </h2>
          <Link
            to="/hackathons"
            className="text-xs font-mono font-semibold text-zinc-950 hover:text-zinc-700 underline flex items-center gap-1"
          >
            <span>Explore All Events</span>
          </Link>
        </div>

        {loadingSubmissions ? (
          <p className="text-xs font-mono text-zinc-400">Loading submissions...</p>
        ) : mySubmissions.length === 0 ? (
          <p className="text-xs font-mono text-zinc-400 py-4">
            You haven't submitted any hackathons yet. Use the form above to add an event.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 text-zinc-400 font-mono font-semibold border-b border-zinc-200">
                <tr>
                  <th className="py-3 px-4">Title</th>
                  <th className="py-3 px-4">Mode</th>
                  <th className="py-3 px-4">Dates</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 text-zinc-700">
                {mySubmissions.map((sub) => {
                  const isApproved = (sub.approvalStatus || '').toLowerCase() === 'approved';
                  return (
                    <tr
                      key={sub._id}
                      className={`hover:bg-zinc-100 transition-colors ${
                        editingId === sub._id ? 'bg-zinc-100' : ''
                      }`}
                    >
                      <td className="py-3 px-4">
                        <div className="font-semibold text-zinc-950 line-clamp-1">{sub.title}</div>
                        {sub.organizer && (
                          <div className="text-[11px] font-mono text-zinc-500 line-clamp-1">{sub.organizer}</div>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono">{sub.mode}</td>
                      <td className="py-3 px-4 font-mono text-zinc-400">{formatDate(sub.startDate)}</td>
                      <td className="py-3 px-4">
                        <div className="flex flex-col gap-1 items-start">
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-mono font-semibold ${getStatusColor(
                              sub.approvalStatus
                            )}`}
                          >
                            {sub.approvalStatus}
                          </span>
                          {isApproved ? (
                            <Link
                              to="/hackathons"
                              className="text-[10px] font-mono text-zinc-950 hover:text-zinc-700 font-semibold flex items-center gap-0.5"
                            >
                              <span>Live in Explore</span>
                            </Link>
                          ) : (
                            <span className="text-[10px] font-mono text-zinc-800 font-medium">
                              Visible to you in Explore
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5 flex-wrap">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(sub)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold text-zinc-950 bg-zinc-100 hover:bg-zinc-100 border border-zinc-300 transition-colors cursor-pointer"
                            title="Edit hackathon details"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <Link
                            to={`/hackathons/${sub._id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold text-zinc-700 bg-white hover:bg-zinc-200 border border-zinc-200 transition-colors cursor-pointer"
                            title="View public event page"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleToggleApproval(sub._id)}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-mono font-semibold transition-colors cursor-pointer ${
                              isApproved
                                ? 'text-zinc-800 bg-zinc-100 hover:bg-zinc-100 border border-zinc-300'
                                : 'text-zinc-950 bg-zinc-100 hover:bg-zinc-100 border border-zinc-300'
                            }`}
                            title="Toggle approval status"
                          >
                            {isApproved ? 'Mark Pending' : 'Approve Now'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(sub._id, sub.title)}
                            className="inline-flex items-center p-1.5 rounded-md text-xs font-semibold text-zinc-900 bg-zinc-100 hover:bg-zinc-100 border border-zinc-300 transition-colors cursor-pointer"
                            title="Delete hackathon"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default SubmitHackathon;

