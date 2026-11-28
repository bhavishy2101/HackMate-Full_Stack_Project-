// ============================================================
// LOGIN PAGE - Dark Zinc Design System
// ============================================================
import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LogIn,
  UserPlus,
  ShieldAlert,
  Shield,
  Users,
  Code,
  ArrowRight,
  Mail,
  Lock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import ValidatedInput from '../components/forms/ValidatedInput';
import ErrorBanner from '../components/common/ErrorBanner';
import GoogleAuthButton from '../components/common/GoogleAuthButton';
import { extractApiError } from '../utils/helpers';

export const LoginPage = () => {
  useDocumentTitle('Sign In | HackMate');

  const { login, googleLogin } = useAuth();
  const { showSuccess } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const from = location.state?.from?.pathname || location.state?.from || '/dashboard';
  const isRedirected = Boolean(location.state?.from);

  const handleQuickDemo = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setFieldErrors({});
    setGeneralError('');
    setIsRateLimited(false);
  };

  const validate = () => {
    const errors = {};
    if (!email.trim()) errors.email = 'Email address is required';
    else if (!/\S+@\S+\.\S+/.test(email)) errors.email = 'Invalid email format';
    if (!password) errors.password = 'Password is required';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleGoogleAuth = async (googlePayload) => {
    setGeneralError('');
    setIsRateLimited(false);
    await googleLogin(googlePayload);
    showSuccess('Signed in with Google');
    navigate(from, { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGeneralError('');
    setIsRateLimited(false);
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      await login({ email, password });
      showSuccess('Welcome back to HackMate');
      navigate(from, { replace: true });
    } catch (err) {
      if (err.response?.status === 429) {
        setIsRateLimited(true);
        setGeneralError(
          err.response?.data?.message || 'Too many login attempts. Please wait 15 minutes.'
        );
      } else {
        setGeneralError(extractApiError(err));
      }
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
            Welcome to HackMate
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 mt-1 font-mono">
            Access your hackathons, teams, and collaboration hub
          </p>
        </div>

        {/* Auth Mode Switcher Tabs */}
        <div className="flex bg-zinc-900 border border-zinc-800 p-1 rounded-md mb-6">
          <button
            type="button"
            className="flex-1 py-2 px-3 rounded text-xs font-semibold bg-zinc-800 text-zinc-100 shadow-sm transition-all text-center inline-flex items-center justify-center gap-1.5"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </button>
          <Link
            to="/register"
            state={{ from: location.state?.from }}
            className="flex-1 py-2 px-3 rounded text-xs font-medium text-zinc-500 hover:text-zinc-200 transition-all text-center inline-flex items-center justify-center gap-1.5"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Sign Up</span>
          </Link>
        </div>

        {/* Contextual Redirect Banner */}
        {isRedirected && (
          <div className="mb-6 p-3.5 rounded-md bg-zinc-900 border border-zinc-800 flex items-start gap-3">
            <ShieldAlert className="w-4 h-4 text-orange-400 flex-shrink-0 mt-0.5" />
            <div className="text-xs">
              <strong className="text-zinc-100 font-semibold block mb-0.5">
                Authentication Required
              </strong>
              <span className="text-zinc-400 leading-relaxed">
                Sign in below, or click{' '}
                <Link
                  to="/register"
                  state={{ from: location.state?.from }}
                  className="font-bold text-orange-400 hover:text-orange-300 underline"
                >
                  Sign Up
                </Link>{' '}
                to create an account and continue.
              </span>
            </div>
          </div>
        )}

        {/* 1-Click Demo Credentials */}
        <div className="mb-6 p-3.5 bg-zinc-900 border border-zinc-800 rounded-md">
          <p className="text-xs font-mono text-zinc-500 mb-2 tracking-wider">
            Demo Accounts - One-click fill
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleQuickDemo('admin@hackmate.dev', 'Admin@123')}
              className="inline-flex items-center justify-center gap-1 py-1.5 px-2 bg-zinc-800 text-orange-400 hover:bg-zinc-700 text-[11px] font-mono font-semibold rounded border border-zinc-700 transition-colors truncate"
              title="Admin: Full Dashboard + Moderation"
            >
              <Shield className="w-3 h-3 flex-shrink-0" />
              <span>Admin</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('aarav@hackmate.dev', 'User@123')}
              className="inline-flex items-center justify-center gap-1 py-1.5 px-2 bg-zinc-800 text-zinc-200 hover:bg-zinc-700 text-[11px] font-mono font-semibold rounded border border-zinc-700 transition-colors truncate"
              title="Team Leader: Neural Ninjas"
            >
              <Users className="w-3 h-3 flex-shrink-0" />
              <span>Team Leader</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('priya@hackmate.dev', 'User@123')}
              className="inline-flex items-center justify-center gap-1 py-1.5 px-2 bg-zinc-800 text-orange-400 hover:bg-zinc-700 text-[11px] font-mono font-semibold rounded border border-zinc-700 transition-colors truncate"
              title="Solo Participant: AI/ML Developer"
            >
              <Code className="w-3 h-3 flex-shrink-0" />
              <span>Developer</span>
            </button>
          </div>
        </div>

        {/* General / Rate-Limit Error Banner */}
        {generalError && (
          <ErrorBanner
            message={generalError}
            className={isRateLimited ? 'border-amber-800 bg-amber-500/10 text-amber-400' : ''}
          />
        )}

        {/* Google Sign-In */}
        <GoogleAuthButton
          mode="signin"
          onAuth={handleGoogleAuth}
          onError={(err) => setGeneralError(extractApiError(err))}
          disabled={isSubmitting}
        />

        <div className="relative flex items-center my-5">
          <div className="flex-grow border-t border-zinc-800" />
          <span className="px-3 text-[11px] font-mono text-zinc-500">or continue with email</span>
          <div className="flex-grow border-t border-zinc-800" />
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <ValidatedInput
            label="Email Address"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={fieldErrors.email}
            placeholder="name@example.com"
            required
            icon={<Mail className="w-4 h-4 text-zinc-500" />}
          />

          <ValidatedInput
            label="Password"
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={fieldErrors.password}
            placeholder="Enter your password"
            required
            icon={<Lock className="w-4 h-4 text-zinc-500" />}
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-zinc-100 hover:bg-white disabled:bg-zinc-800 text-zinc-950 disabled:text-zinc-500 font-semibold text-xs rounded-md shadow-sm transition-colors mt-2"
          >
            {isSubmitting ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-zinc-400 border-t-transparent rounded-full animate-spin" />
                <span>Signing In...</span>
              </>
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-zinc-500 font-mono border-t border-zinc-800 pt-4">
          Don't have an account yet?{' '}
          <Link to="/register" state={{ from: location.state?.from }} className="font-semibold text-orange-400 hover:text-orange-300 transition-colors">
            Create an Account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
