// ============================================================
// LOGIN PAGE COMPONENT
// Features:
// - Form validation (email + password)
// - Top Tab switcher between "Sign In" and "Sign Up"
// - Helpful banner when redirected from an unauthenticated action
// - 1-Click Demo Credentials buttons for quick evaluator testing
//   (Admin, Team Leader "Aarav", Solo Participant "Priya")
// - Rate-limit error display (HTTP 429 banner if triggered)
// - Success toast notification and automatic redirection
// - Clean responsive layout, Lucide icons, zero emojis
// ============================================================
import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LogIn,
  UserPlus,
  ShieldAlert,
  Shield,
  Crown,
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
import { extractApiError } from '../utils/helpers';

export const LoginPage = () => {
  useDocumentTitle('Sign In | HackMate');

  const { login } = useAuth();
  const { showSuccess } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Intended destination or default to /dashboard
  const from = location.state?.from?.pathname || location.state?.from || '/dashboard';
  const isRedirected = Boolean(location.state?.from);

  // 1-Click Demo Logins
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
      <div className="bg-white rounded-lg border border-slate-200 p-6 sm:p-8 shadow-sm">
        
        {/* Brand Icon & Heading */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-lg bg-indigo-600 text-white font-bold text-xl flex items-center justify-center mx-auto mb-3 shadow-sm">
            H
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            Welcome to HackMate
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Access your hackathons, teams, and collaboration hub
          </p>
        </div>

        {/* ── Auth Mode Switcher Tabs ─────────────────────────── */}
        <div className="flex bg-slate-100 p-1 rounded-md mb-6">
          <button
            type="button"
            className="flex-1 py-2 px-3 rounded text-xs font-semibold bg-white text-indigo-700 shadow-sm transition-all text-center inline-flex items-center justify-center gap-1.5"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </button>
          <Link
            to="/register"
            state={{ from: location.state?.from }}
            className="flex-1 py-2 px-3 rounded text-xs font-medium text-slate-600 hover:text-slate-900 transition-all text-center inline-flex items-center justify-center gap-1.5"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Sign Up</span>
          </Link>
        </div>

        {/* ── Contextual Notification Banner if redirected ────── */}
        {isRedirected && (
          <div className="mb-6 p-3.5 rounded-md bg-indigo-50 border border-indigo-100 flex items-start gap-3">
            <ShieldAlert className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
            <div className="text-xs">
              <strong className="text-indigo-900 font-semibold block mb-0.5">
                Authentication Required
              </strong>
              <span className="text-indigo-700 leading-relaxed">
                Sign in below, or click{' '}
                <Link
                  to="/register"
                  state={{ from: location.state?.from }}
                  className="font-bold underline hover:text-indigo-950"
                >
                  Sign Up
                </Link>{' '}
                to create an account and continue.
              </span>
            </div>
          </div>
        )}

        {/* ── 1-Click Demo Credentials Quick Fill ───────────── */}
        <div className="mb-6 p-3.5 bg-slate-50 border border-slate-200 rounded-md">
          <p className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
            Demo Accounts (One-Click Fill)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleQuickDemo('admin@hackmate.dev', 'Admin@123')}
              className="inline-flex items-center justify-center gap-1 py-1.5 px-2 bg-white text-purple-700 hover:bg-purple-50 text-[11px] font-semibold rounded border border-purple-200 transition-colors truncate"
              title="Admin: Full Dashboard + Moderation"
            >
              <Crown className="w-3 h-3 text-purple-600 flex-shrink-0" />
              <span>Admin</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('aarav@hackmate.dev', 'User@123')}
              className="inline-flex items-center justify-center gap-1 py-1.5 px-2 bg-white text-indigo-700 hover:bg-indigo-50 text-[11px] font-semibold rounded border border-indigo-200 transition-colors truncate"
              title="Team Leader: Neural Ninjas"
            >
              <Users className="w-3 h-3 text-indigo-600 flex-shrink-0" />
              <span>Team Leader</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('priya@hackmate.dev', 'User@123')}
              className="inline-flex items-center justify-center gap-1 py-1.5 px-2 bg-white text-emerald-700 hover:bg-emerald-50 text-[11px] font-semibold rounded border border-emerald-200 transition-colors truncate"
              title="Solo Participant: AI/ML Developer"
            >
              <Code className="w-3 h-3 text-emerald-600 flex-shrink-0" />
              <span>Developer</span>
            </button>
          </div>
        </div>

        {/* General / Rate-Limit Error Banner */}
        {generalError && (
          <ErrorBanner
            message={generalError}
            className={isRateLimited ? 'border-amber-300 bg-amber-50 text-amber-900' : ''}
          />
        )}

        {/* ── Login Form ───────────────────────────────────────── */}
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
            icon={<Mail className="w-4 h-4 text-slate-400" />}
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
            icon={<Lock className="w-4 h-4 text-slate-400" />}
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold text-xs rounded-md shadow-sm transition-colors mt-2"
          >
            {isSubmitting ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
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

        <div className="mt-6 text-center text-xs text-slate-500 border-t border-slate-100 pt-4">
          Don't have an account yet?{' '}
          <Link
            to="/register"
            state={{ from: location.state?.from }}
            className="font-semibold text-indigo-600 hover:underline"
          >
            Create an Account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
