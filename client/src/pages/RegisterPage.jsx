// ============================================================
// REGISTER PAGE - Dark Zinc Design System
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
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import ValidatedInput from '../components/forms/ValidatedInput';
import ErrorBanner from '../components/common/ErrorBanner';
import GoogleAuthButton from '../components/common/GoogleAuthButton';
import { extractApiError } from '../utils/helpers';

export const RegisterPage = () => {
  useDocumentTitle('Create an Account | HackMate');

  const { register, googleLogin } = useAuth();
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
    else if (formData.password.length < 6) errors.password = 'Password must be at least 6 characters';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleGoogleAuth = async (googlePayload) => {
    setGeneralError('');
    await googleLogin(googlePayload);
    showSuccess('Signed up with Google');
    navigate(from, { replace: true });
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
      <div className="pro-card rounded-xl p-6 sm:p-8 shadow-2xl">

        {/* Brand Icon & Heading */}
        <div className="text-center mb-6">
          <div className="w-10 h-10 rounded-lg bg-zinc-100 text-zinc-950 font-mono font-bold text-sm flex items-center justify-center mx-auto mb-3 tracking-tighter">
            HM
          </div>
          <h1 className="text-xl sm:text-2xl font-display font-bold text-zinc-100">
            Join HackMate
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 mt-1 font-mono">
            Build your team profile and find like-minded hackers
          </p>
        </div>

        {/* Auth Mode Switcher Tabs */}
        <div className="flex bg-zinc-900 border border-zinc-800 p-1 rounded-md mb-6">
          <Link
            to="/login"
            state={{ from: location.state?.from }}
            className="flex-1 py-2 px-3 rounded text-xs font-medium text-zinc-500 hover:text-zinc-200 transition-all text-center inline-flex items-center justify-center gap-1.5"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </Link>
          <button
            type="button"
            className="flex-1 py-2 px-3 rounded text-xs font-semibold bg-zinc-800 text-zinc-100 shadow-sm transition-all text-center inline-flex items-center justify-center gap-1.5"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Sign Up</span>
          </button>
        </div>

        {/* Contextual Redirect Banner */}
        {isRedirected && (
          <div className="mb-6 p-3.5 rounded-md bg-zinc-900 border border-zinc-800 flex items-start gap-3">
            <Zap className="w-4 h-4 text-orange-400 flex-shrink-0 mt-0.5" />
            <div className="text-xs">
              <strong className="text-zinc-100 font-semibold block mb-0.5">
                Instant Account Setup
              </strong>
              <span className="text-zinc-400 leading-relaxed">
                Fill in your details below. You will be automatically signed in and redirected to your destination.
              </span>
            </div>
          </div>
        )}

        {/* 1-Click Demo Fill */}
        <div className="mb-6 flex items-center justify-between p-3 bg-zinc-900 rounded-md border border-zinc-800">
          <span className="text-xs font-mono text-zinc-500">
            Testing HackMate?
          </span>
          <button
            type="button"
            onClick={handleDemoFill}
            className="inline-flex items-center gap-1 text-xs text-zinc-200 hover:text-zinc-100 font-semibold bg-zinc-800 hover:bg-zinc-700 px-2.5 py-1 rounded border border-zinc-700 shadow-sm transition-colors"
          >
            <Zap className="w-3 h-3 text-orange-400" />
            Auto-fill sample user
          </button>
        </div>

        {generalError && <ErrorBanner message={generalError} />}

        {/* Google Sign-Up */}
        <GoogleAuthButton
          mode="signup"
          onAuth={handleGoogleAuth}
          onError={(err) => setGeneralError(extractApiError(err))}
          disabled={isSubmitting}
        />

        <div className="relative flex items-center my-5">
          <div className="flex-grow border-t border-zinc-800" />
          <span className="px-3 text-[11px] font-mono text-zinc-500">or sign up with email</span>
          <div className="flex-grow border-t border-zinc-800" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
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

          <ValidatedInput
            label="College / University"
            name="college"
            value={formData.college}
            onChange={handleChange}
            placeholder="e.g. IIT Bombay / BITS Pilani"
            icon={<School className="w-4 h-4 text-zinc-500" />}
          />

          <ValidatedInput
            label="Degree / Primary Role"
            name="courseOrRole"
            value={formData.courseOrRole}
            onChange={handleChange}
            placeholder="e.g. Full-Stack Developer / AI Specialist"
            icon={<Briefcase className="w-4 h-4 text-zinc-500" />}
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-zinc-100 hover:bg-white disabled:bg-zinc-800 text-zinc-950 disabled:text-zinc-500 font-semibold text-xs rounded-md shadow-sm transition-colors mt-2"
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

        <div className="mt-6 text-center text-xs text-zinc-500 font-mono border-t border-zinc-800 pt-4">
          Already have an account?{' '}
          <Link
            to="/login"
            state={{ from: location.state?.from }}
            className="font-semibold text-orange-400 hover:text-orange-300 transition-colors"
          >
            Sign in here
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
