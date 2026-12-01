// ============================================================
// REGISTER PAGE - Multi-Step Teammate Profile Onboarding (5 Steps)
// ============================================================
import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LogIn,
  UserPlus,
  Zap,
  ArrowLeft,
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

const STEPS = [
  { id: 1, title: 'Account', subtitle: 'Login credentials' },
  { id: 2, title: 'Education', subtitle: 'College & location' },
  { id: 3, title: 'Experience', subtitle: 'Bio & availability' },
  { id: 4, title: 'Skills', subtitle: 'Tech stack & roles' },
  { id: 5, title: 'Links', subtitle: 'Portfolio & review' },
];

export const RegisterPage = () => {
  useDocumentTitle('Create an Account | HackMate');

  const { register } = useAuth();
  const { showSuccess } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [currentStep, setCurrentStep] = useState(1);
  const [maxVisitedStep, setMaxVisitedStep] = useState(1);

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

  const validateStep = (step) => {
    const errors = {};
    if (step === 1) {
      if (!formData.name.trim()) errors.name = 'Full name is required';
      if (!formData.email.trim()) errors.email = 'Email address is required';
      else if (!/\S+@\S+\.\S+/.test(formData.email)) errors.email = 'Valid email is required';
      if (!formData.password) errors.password = 'Password is required';
      else if (formData.password.length < 6) errors.password = 'Password must be at least 6 characters';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    setGeneralError('');
    if (!validateStep(currentStep)) return;
    const nextStep = Math.min(STEPS.length, currentStep + 1);
    setCurrentStep(nextStep);
    setMaxVisitedStep((prev) => Math.max(prev, nextStep));
  };

  const handleBack = () => {
    setGeneralError('');
    setCurrentStep((prev) => Math.max(1, prev - 1));
  };

  const handleJumpToStep = (stepId) => {
    if (stepId === currentStep) return;
    if (stepId > currentStep && !validateStep(currentStep)) return;
    if (stepId <= maxVisitedStep) {
      setGeneralError('');
      setCurrentStep(stepId);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGeneralError('');
    if (!validateStep(1)) {
      setCurrentStep(1);
      return;
    }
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

  const remainingSteps = STEPS.length - currentStep;
  const progressPercent = Math.round((currentStep / STEPS.length) * 100);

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
            Complete your teammate profile in 5 quick steps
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
                Complete the steps below. You will be automatically signed in and redirected to your destination.
              </span>
            </div>
          </div>
        )}

        {/* ── Multi-Step Progress Header (X/5 & Remaining) ───── */}
        <div className="mb-6 p-4 rounded-lg bg-zinc-50 border border-zinc-200 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-bold text-zinc-950">
              Step {currentStep}/{STEPS.length}: {STEPS[currentStep - 1].title}
            </span>
            <span className="text-zinc-500">
              {remainingSteps === 0
                ? 'Final step'
                : `${remainingSteps} ${remainingSteps === 1 ? 'step' : 'steps'} remaining`}
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-1.5 bg-zinc-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-zinc-950 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Clickable Step Indicators */}
          <div className="grid grid-cols-5 gap-1.5 pt-1">
            {STEPS.map((step) => {
              const isActive = step.id === currentStep;
              const isCompleted = step.id < currentStep;
              const isClickable = step.id <= maxVisitedStep;
              return (
                <button
                  key={step.id}
                  type="button"
                  disabled={!isClickable}
                  onClick={() => handleJumpToStep(step.id)}
                  className={`py-1.5 px-2 rounded border text-left transition-all ${
                    isActive
                      ? 'bg-zinc-950 border-zinc-950 text-white'
                      : isCompleted
                      ? 'bg-white border-zinc-300 text-zinc-900 hover:border-zinc-400 cursor-pointer'
                      : isClickable
                      ? 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-300 cursor-pointer'
                      : 'bg-zinc-100 border-zinc-200 text-zinc-400 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono font-bold">
                    <span>0{step.id}</span>
                    {isCompleted && <Check className="w-3 h-3 text-orange-500" />}
                  </div>
                  <div className="text-[11px] font-semibold truncate mt-0.5">{step.title}</div>
                </button>
              );
            })}
          </div>
        </div>

        {generalError && <ErrorBanner message={generalError} />}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (currentStep < STEPS.length) {
              handleNext();
            }
          }}
          className="space-y-6"
        >
          {/* ── STEP 1: Account Credentials ───────────────────── */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-sm font-bold text-zinc-950">Account Credentials</h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Set up your name, email, and password to sign in to HackMate.
                </p>
              </div>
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
            </div>
          )}

          {/* ── STEP 2: Education & Location ──────────────────── */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-sm font-bold text-zinc-950">Education &amp; Location</h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Helps teammates find builders from nearby cities or colleges.
                </p>
              </div>
              <ValidatedInput
                label="College / University"
                name="college"
                value={formData.college}
                onChange={handleChange}
                placeholder="e.g. IIT Bombay / BITS Pilani"
                icon={<School className="w-4 h-4 text-zinc-500" />}
              />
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
          )}

          {/* ── STEP 3: Experience, Availability & Bio ────────── */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-sm font-bold text-zinc-950">Experience &amp; Pitch</h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Share your hackathon background and what you want to build.
                </p>
              </div>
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
                rows={4}
                value={formData.bio}
                onChange={handleChange}
                placeholder="Introduce yourself, your coding interests, and what kind of hackathon projects you want to build..."
              />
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
          )}

          {/* ── STEP 4: Skills & Preferred Roles ──────────────── */}
          {currentStep === 4 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-sm font-bold text-zinc-950">Skills &amp; Preferred Roles</h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Used by the Smart Matching Engine to pair you with complementary teams.
                </p>
              </div>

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
            </div>
          )}

          {/* ── STEP 5: Portfolio Links & Review ──────────────── */}
          {currentStep === 5 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-sm font-bold text-zinc-950">Portfolio Links &amp; Review</h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Add optional links so team leaders can check your work, or click back to edit any previous step.
                </p>
              </div>

              <div className="space-y-3">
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
                  placeholder="https://linkedin.com/in/username"
                  icon={<Link2 className="w-4 h-4 text-zinc-500" />}
                />
                <ValidatedInput
                  label="Personal Website / Portfolio URL"
                  name="portfolio"
                  type="url"
                  value={formData.portfolio}
                  onChange={handleChange}
                  placeholder="https://yoursite.dev"
                  icon={<Globe className="w-4 h-4 text-zinc-500" />}
                />
              </div>

              {/* Quick Profile Summary */}
              <div className="p-4 rounded-lg bg-zinc-50 border border-zinc-200 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-zinc-950">Profile Summary</span>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(1)}
                    className="text-orange-600 hover:underline font-mono text-[11px] font-semibold"
                  >
                    Edit from Step 1
                  </button>
                </div>
                <p className="text-zinc-700">
                  <strong>{formData.name || '—'}</strong> · {formData.email || '—'}
                </p>
                {(formData.courseOrRole || formData.college) && (
                  <p className="text-zinc-600">
                    {[formData.courseOrRole, formData.college].filter(Boolean).join(' · ')}
                  </p>
                )}
                {(formData.city || formData.state) && (
                  <p className="text-zinc-500 font-mono">
                    {[formData.city, formData.state].filter(Boolean).join(', ')}
                  </p>
                )}
                <p className="text-zinc-600 font-mono">
                  {formData.experienceLevel} · {formData.availability} · {skills.length} skill(s) · {preferredRoles.length} role(s)
                </p>
              </div>
            </div>
          )}

          {/* ── Step Navigation Buttons ───────────────────────── */}
          <div className="flex items-center justify-between gap-3 pt-4 border-t border-zinc-200">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-1.5 py-2.5 px-4 bg-white hover:bg-zinc-100 text-zinc-800 border border-zinc-300 font-semibold text-xs rounded-md transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>
            ) : (
              <span className="text-[11px] font-mono text-zinc-400">
                Step 1 of {STEPS.length}
              </span>
            )}

            {currentStep < STEPS.length ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 py-2.5 px-5 bg-zinc-950 hover:bg-zinc-800 text-white font-semibold text-xs rounded-md shadow-sm transition-colors"
              >
                <span>Next Step</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 py-2.5 px-5 bg-zinc-950 hover:bg-zinc-800 disabled:bg-zinc-200 text-white disabled:text-zinc-500 font-semibold text-xs rounded-md shadow-sm transition-colors"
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
            )}
          </div>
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
