// ============================================================
// REGISTER PAGE - Full Teammate Profile Onboarding
// ============================================================
import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LogIn,
  UserPlus,
  Zap,
  ArrowRight,
  User,
  Mail,
  Lock,
  School,
  Briefcase,
  MapPin,
  Check,
  Code2,
  Link2,
  Globe,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import ValidatedInput from '../components/forms/ValidatedInput';
import SkillSelector from '../components/forms/SkillSelector';
import ErrorBanner from '../components/common/ErrorBanner';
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

export const RegisterPage = () => {
  useDocumentTitle('Create an Account | HackMate');

  const { register } = useAuth();
  const { showSuccess } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    college: '',
    courseOrRole: '',
    city: '',
    state: '',
    experienceLevel: 'Beginner',
    availability: 'Available',
    lookingForTeam: true,
    bio: '',
    github: '',
    linkedin: '',
    portfolio: '',
  });

  const [skills, setSkills] = useState([]);
  const [preferredRoles, setPreferredRoles] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const from = location.state?.from?.pathname || location.state?.from || '/';
  const isRedirected = Boolean(location.state?.from);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const toggleRole = (role) => {
    setPreferredRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  };

  const validate = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = 'Full name is required';
    if (!formData.email.trim()) errors.email = 'Email address is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) errors.email = 'Valid email is required';
    if (!formData.password) errors.password = 'Password is required';
    else if (formData.password.length < 6) errors.password = 'Password must be at least 6 characters';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGeneralError('');
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        college: formData.college.trim(),
        courseOrRole: formData.courseOrRole.trim(),
        bio: formData.bio.trim(),
        experienceLevel: formData.experienceLevel,
        availability: formData.availability,
        lookingForTeam: formData.lookingForTeam,
        location: {
          city: formData.city.trim(),
          state: formData.state.trim(),
        },
        skills,
        preferredRoles,
        links: {
          github: formData.github.trim(),
          linkedin: formData.linkedin.trim(),
          portfolio: formData.portfolio.trim(),
        },
      };

      await register(payload);
      showSuccess(`Account created for ${formData.name}`);
      navigate(from, { replace: true });
    } catch (err) {
      setGeneralError(extractApiError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto my-8 sm:my-12 px-4">
      <div className="pro-card rounded-xl p-6 sm:p-8 shadow-2xl">

        {/* Brand Icon & Heading */}
        <div className="text-center mb-6">
          <div className="w-10 h-10 rounded-lg bg-zinc-100 text-zinc-950 font-mono font-bold text-sm flex items-center justify-center mx-auto mb-3 tracking-tighter">
            HM
          </div>
          <h1 className="text-xl sm:text-2xl font-display font-bold text-zinc-950">
            Join HackMate
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 mt-1 font-mono">
            Create your account and complete your teammate profile
          </p>
        </div>

        {/* Auth Mode Switcher Tabs */}
        <div className="flex bg-white border border-zinc-200 p-1 rounded-md mb-6 max-w-md mx-auto">
          <Link
            to="/login"
            state={{ from: location.state?.from }}
            className="flex-1 py-2 px-3 rounded text-xs font-medium text-zinc-500 hover:text-zinc-900 transition-all text-center inline-flex items-center justify-center gap-1.5"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </Link>
          <button
            type="button"
            className="flex-1 py-2 px-3 rounded text-xs font-semibold bg-zinc-100 text-zinc-950 shadow-sm transition-all text-center inline-flex items-center justify-center gap-1.5"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Sign Up</span>
          </button>
        </div>

        {/* Contextual Redirect Banner */}
        {isRedirected && (
          <div className="mb-6 p-3.5 rounded-md bg-white border border-zinc-200 flex items-start gap-3">
            <Zap className="w-4 h-4 text-zinc-950 flex-shrink-0 mt-0.5" />
            <div className="text-xs">
              <strong className="text-zinc-950 font-semibold block mb-0.5">
                Instant Account Setup
              </strong>
              <span className="text-zinc-500 leading-relaxed">
                Fill in your details below. You will be automatically signed in and redirected to your destination.
              </span>
            </div>
          </div>
        )}

        {generalError && <ErrorBanner message={generalError} />}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Account & Education */}
          <div className="space-y-4">
            <h2 className="text-xs font-mono font-semibold text-zinc-500 border-b border-zinc-200 pb-1.5">
              Account &amp; Education
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <ValidatedInput
                label="Full Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                error={fieldErrors.name}
                placeholder="e.g. Rohan Sharma"
                required
                icon={<User className="w-4 h-4 text-zinc-500" />}
              />
              <ValidatedInput
                label="Email Address"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                error={fieldErrors.email}
                placeholder="e.g. rohan@example.com"
                required
                icon={<Mail className="w-4 h-4 text-zinc-500" />}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <ValidatedInput
                label="Password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                error={fieldErrors.password}
                placeholder="At least 6 characters"
                required
                icon={<Lock className="w-4 h-4 text-zinc-500" />}
              />
              <ValidatedInput
                label="College / University"
                name="college"
                value={formData.college}
                onChange={handleChange}
                placeholder="e.g. IIT Bombay / BITS Pilani"
                icon={<School className="w-4 h-4 text-zinc-500" />}
              />
            </div>

            <ValidatedInput
              label="Degree / Year / Field"
              name="courseOrRole"
              value={formData.courseOrRole}
              onChange={handleChange}
              placeholder="e.g. B.Tech CSE, 3rd Year - Full-Stack Developer"
              icon={<Briefcase className="w-4 h-4 text-zinc-500" />}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <ValidatedInput
                label="City"
                name="city"
                value={formData.city}
                onChange={handleChange}
                placeholder="e.g. Mumbai, Bangalore"
                icon={<MapPin className="w-4 h-4 text-zinc-500" />}
              />
              <ValidatedInput
                label="State / Region"
                name="state"
                value={formData.state}
                onChange={handleChange}
                placeholder="e.g. Maharashtra, Karnataka"
              />
            </div>
          </div>

          {/* Section 2: Teammate Profile & Skills */}
          <div className="space-y-4">
            <h2 className="text-xs font-mono font-semibold text-zinc-500 border-b border-zinc-200 pb-1.5">
              Teammate Profile &amp; Skills
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
              <ValidatedInput
                label="Availability Status"
                name="availability"
                type="select"
                value={formData.availability}
                onChange={handleChange}
                options={['Available', 'Busy', 'In a Team']}
              />
            </div>

            <ValidatedInput
              label="Short Bio / Pitch"
              name="bio"
              type="textarea"
              rows={3}
              value={formData.bio}
              onChange={handleChange}
              placeholder="Introduce yourself, your coding interests, and what kind of hackathon projects you want to build..."
            />

            <SkillSelector skills={skills} onChange={setSkills} />

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-zinc-500">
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
                          ? 'bg-orange-500/10 border-orange-500/40 text-orange-600'
                          : 'bg-white border-zinc-200 text-zinc-600 hover:border-zinc-300'
                      }`}
                    >
                      <span className="truncate">{role}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-orange-600 flex-shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2.5 p-3 bg-zinc-50 border border-zinc-200 rounded-md">
              <input
                id="lookingForTeam"
                name="lookingForTeam"
                type="checkbox"
                checked={formData.lookingForTeam}
                onChange={handleChange}
                className="w-4 h-4 accent-orange-500 rounded border-zinc-300"
              />
              <label htmlFor="lookingForTeam" className="text-xs font-semibold text-zinc-700 cursor-pointer">
                Actively looking for a hackathon team (Show me in Smart Matches)
              </label>
            </div>
          </div>

          {/* Section 3: Portfolio & Links */}
          <div className="space-y-4">
            <h2 className="text-xs font-mono font-semibold text-zinc-500 border-b border-zinc-200 pb-1.5">
              Portfolio &amp; Links (Optional)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <ValidatedInput
                label="GitHub URL"
                name="github"
                type="url"
                value={formData.github}
                onChange={handleChange}
                placeholder="https://github.com/username"
                icon={<Code2 className="w-4 h-4 text-zinc-500" />}
              />
              <ValidatedInput
                label="LinkedIn URL"
                name="linkedin"
                type="url"
                value={formData.linkedin}
                onChange={handleChange}
                placeholder="https://linkedin.com/in/..."
                icon={<Link2 className="w-4 h-4 text-zinc-500" />}
              />
              <ValidatedInput
                label="Portfolio URL"
                name="portfolio"
                type="url"
                value={formData.portfolio}
                onChange={handleChange}
                placeholder="https://yoursite.dev"
                icon={<Globe className="w-4 h-4 text-zinc-500" />}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-zinc-950 hover:bg-zinc-800 disabled:bg-zinc-200 text-white disabled:text-zinc-500 font-semibold text-xs rounded-md shadow-sm transition-colors mt-2"
          >
            {isSubmitting ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-zinc-400 border-t-transparent rounded-full animate-spin" />
                <span>Creating Account...</span>
              </>
            ) : (
              <>
                <span>Create Account and Sign In</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-zinc-500 font-mono border-t border-zinc-200 pt-4">
          Already have an account?{' '}
          <Link
            to="/login"
            state={{ from: location.state?.from }}
            className="font-semibold text-zinc-950 hover:text-zinc-700 transition-colors"
          >
            Sign in here
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
