// ============================================================
// REGISTER PAGE COMPONENT
// Features:
// - Top Tab switcher between "Sign In" and "Sign Up"
// - Validated account creation (Name, Email, Password, College, Course)
// - 1-Click Demo Fill button for instant testing
// - Error handling with inline feedback and toast notifications
// - Direct instant sign-in on registration (NO separate sign-in needed!)
// - Preserves intended destination so user continues right where they left off
// - Clean responsive layout, Lucide icons, zero emojis
// ============================================================
import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LogIn,
  UserPlus,
  Sparkles,
  ArrowRight,
  User,
  Mail,
  Lock,
  School,
  Briefcase,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import ValidatedInput from '../components/forms/ValidatedInput';
import ErrorBanner from '../components/common/ErrorBanner';
import { extractApiError } from '../utils/helpers';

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
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Intended destination or default to /dashboard
  const from = location.state?.from?.pathname || location.state?.from || '/dashboard';
  const isRedirected = Boolean(location.state?.from);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (fieldErrors[e.target.name]) {
      setFieldErrors((prev) => ({ ...prev, [e.target.name]: '' }));
    }
  };

  const handleDemoFill = () => {
    const randomNum = Math.floor(100 + Math.random() * 900);
    setFormData({
      name: 'Rohan Sharma',
      email: `rohan${randomNum}@hackmate.dev`,
      password: 'User@123',
      college: 'BITS Pilani',
      courseOrRole: 'Full-Stack Developer',
    });
    setFieldErrors({});
    setGeneralError('');
  };

  const validate = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = 'Full name is required';
    if (!formData.email.trim()) errors.email = 'Email address is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) errors.email = 'Valid email is required';

    if (!formData.password) errors.password = 'Password is required';
    else if (formData.password.length < 6)
      errors.password = 'Password must be at least 6 characters';

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGeneralError('');

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await register(formData);
      showSuccess(`Account created for ${formData.name}`);
      navigate(from, { replace: true });
    } catch (err) {
      setGeneralError(extractApiError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-8 sm:my-12 px-4">
      <div className="bg-white rounded-lg border border-slate-200 p-6 sm:p-8 shadow-sm">
        
        {/* Brand Icon & Heading */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-lg bg-indigo-600 text-white font-bold text-xl flex items-center justify-center mx-auto mb-3 shadow-sm">
            H
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            Join HackMate
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Build your team profile and find like-minded hackers
          </p>
        </div>

        {/* ── Auth Mode Switcher Tabs ─────────────────────────── */}
        <div className="flex bg-slate-100 p-1 rounded-md mb-6">
          <Link
            to="/login"
            state={{ from: location.state?.from }}
            className="flex-1 py-2 px-3 rounded text-xs font-medium text-slate-600 hover:text-slate-900 transition-all text-center inline-flex items-center justify-center gap-1.5"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </Link>
          <button
            type="button"
            className="flex-1 py-2 px-3 rounded text-xs font-semibold bg-white text-indigo-700 shadow-sm transition-all text-center inline-flex items-center justify-center gap-1.5"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Sign Up</span>
          </button>
        </div>

        {/* ── Contextual Notification Banner if redirected ────── */}
        {isRedirected && (
          <div className="mb-6 p-3.5 rounded-md bg-indigo-50 border border-indigo-100 flex items-start gap-3">
            <Sparkles className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
            <div className="text-xs">
              <strong className="text-indigo-900 font-semibold block mb-0.5">
                Instant Account Setup
              </strong>
              <span className="text-indigo-700 leading-relaxed">
                Fill in your details below. You will be automatically signed in and redirected to your destination.
              </span>
            </div>
          </div>
        )}

        {/* 1-Click Demo Fill Button */}
        <div className="mb-6 flex items-center justify-between p-3 bg-slate-50 rounded-md border border-slate-200">
          <span className="text-xs font-semibold text-slate-700">
            Testing HackMate?
          </span>
          <button
            type="button"
            onClick={handleDemoFill}
            className="inline-flex items-center gap-1 text-xs text-indigo-700 hover:text-indigo-900 font-semibold bg-white px-2.5 py-1 rounded border border-indigo-200 shadow-sm transition-colors"
          >
            <Sparkles className="w-3 h-3 text-indigo-600" />
            Auto-Fill Sample User
          </button>
        </div>

        {generalError && <ErrorBanner message={generalError} />}

        <form onSubmit={handleSubmit} className="space-y-4">
          <ValidatedInput
            label="Full Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            error={fieldErrors.name}
            placeholder="e.g. Rohan Sharma"
            required
            icon={<User className="w-4 h-4 text-slate-400" />}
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
            icon={<Mail className="w-4 h-4 text-slate-400" />}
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
            icon={<Lock className="w-4 h-4 text-slate-400" />}
          />

          <ValidatedInput
            label="College / University"
            name="college"
            value={formData.college}
            onChange={handleChange}
            placeholder="e.g. IIT Bombay / BITS Pilani"
            icon={<School className="w-4 h-4 text-slate-400" />}
          />

          <ValidatedInput
            label="Degree / Primary Role"
            name="courseOrRole"
            value={formData.courseOrRole}
            onChange={handleChange}
            placeholder="e.g. Full-Stack Developer / AI Specialist"
            icon={<Briefcase className="w-4 h-4 text-slate-400" />}
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold text-xs rounded-md shadow-sm transition-colors mt-6"
          >
            {isSubmitting ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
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

        <div className="mt-6 text-center text-xs text-slate-500 border-t border-slate-100 pt-4">
          Already have an account?{' '}
          <Link
            to="/login"
            state={{ from: location.state?.from }}
            className="font-semibold text-indigo-600 hover:underline"
          >
            Sign In here
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
