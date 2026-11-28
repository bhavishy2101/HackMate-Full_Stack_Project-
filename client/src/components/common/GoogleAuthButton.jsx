// ============================================================
// GOOGLE AUTH BUTTON COMPONENT — Dark Zinc Design System
// Supports:
// - Live Google Identity Services OAuth popup when VITE_GOOGLE_CLIENT_ID
//   is configured and VITE_USE_MOCK !== 'true'
// - Clean Google Account Chooser modal in demo/mock mode or when no
//   client ID is configured, so Sign In & Sign Up with Google works
//   end-to-end out of the box
// ============================================================
import React, { useState } from 'react';
import { X, ArrowRight } from 'lucide-react';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

const DEMO_GOOGLE_ACCOUNTS = [
  {
    name: 'Aarav Shah',
    email: 'aarav@hackmate.dev',
    googleId: 'google_aarav_101',
    subtitle: 'Team Leader · Existing Account',
  },
  {
    name: 'Priya Nair',
    email: 'priya@hackmate.dev',
    googleId: 'google_priya_102',
    subtitle: 'AI/ML Developer · Existing Account',
  },
  {
    name: 'Ananya Verma',
    email: 'ananya.verma@gmail.com',
    googleId: 'google_ananya_103',
    subtitle: 'New Google Account · Instant Sign-Up',
  },
];

const GoogleLogo = () => (
  <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
    />
  </svg>
);

const loadGoogleScript = () =>
  new Promise((resolve, reject) => {
    if (window.google?.accounts?.oauth2) {
      resolve(window.google);
      return;
    }
    const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(window.google));
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Sign-In script.')));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(window.google);
    script.onerror = () => reject(new Error('Failed to load Google Sign-In script.'));
    document.head.appendChild(script);
  });

export const GoogleAuthButton = ({ mode = 'signin', onAuth, onError, disabled = false }) => {
  const [loading, setLoading] = useState(false);
  const [chooserOpen, setChooserOpen] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customEmail, setCustomEmail] = useState('');
  const [customError, setCustomError] = useState('');

  const label = mode === 'signup' ? 'Sign up with Google' : 'Sign in with Google';

  const handleClick = async () => {
    if (disabled || loading) return;

    // Live Google OAuth whenever VITE_GOOGLE_CLIENT_ID is configured
    if (GOOGLE_CLIENT_ID) {
      setLoading(true);
      try {
        const google = await loadGoogleScript();
        const client = google.accounts.oauth2.initTokenClient({
          client_id: GOOGLE_CLIENT_ID,
          scope: 'openid email profile',
          callback: async (tokenResponse) => {
            try {
              if (tokenResponse?.error || !tokenResponse?.access_token) {
                throw new Error(tokenResponse?.error_description || 'Google sign-in was cancelled.');
              }
              if (USE_MOCK) {
                const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                  headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
                });
                if (!userInfoRes.ok) {
                  throw new Error('Failed to fetch Google account profile.');
                }
                const profile = await userInfoRes.json();
                await onAuth({
                  googleId: profile.sub,
                  email: profile.email,
                  name: profile.name || profile.email.split('@')[0],
                  avatarUrl: profile.picture || '',
                });
              } else {
                await onAuth({ accessToken: tokenResponse.access_token });
              }
            } catch (err) {
              if (onError) onError(err);
            } finally {
              setLoading(false);
            }
          },
          error_callback: () => {
            setLoading(false);
            if (onError) onError(new Error('Google sign-in popup was closed or blocked.'));
          },
        });
        client.requestAccessToken({ prompt: 'select_account' });
      } catch (err) {
        setLoading(false);
        if (onError) onError(err);
      }
      return;
    }

    // Demo / Mock mode: open Google Account Chooser modal
    setCustomError('');
    setChooserOpen(true);
  };

  const handleSelectDemoAccount = async (account) => {
    setLoading(true);
    try {
      await onAuth({
        name: account.name,
        email: account.email,
        googleId: account.googleId,
      });
      setChooserOpen(false);
    } catch (err) {
      if (onError) onError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCustomGoogleSubmit = async (e) => {
    e.preventDefault();
    setCustomError('');
    const trimmedEmail = customEmail.trim();
    if (!trimmedEmail || !/\S+@\S+\.\S+/.test(trimmedEmail)) {
      setCustomError('Please enter a valid Google email address.');
      return;
    }
    const trimmedName = customName.trim() || trimmedEmail.split('@')[0];
    setLoading(true);
    try {
      await onAuth({
        name: trimmedName,
        email: trimmedEmail,
        googleId: `google_${Date.now()}`,
      });
      setChooserOpen(false);
    } catch (err) {
      setCustomError(err?.message || 'Google sign-in failed.');
      if (onError) onError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled || loading}
        className="w-full inline-flex items-center justify-center gap-2.5 py-2.5 px-4 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-50 text-zinc-100 font-semibold text-xs rounded-md border border-zinc-800 hover:border-zinc-700 transition-colors"
      >
        {loading ? (
          <>
            <div className="w-3.5 h-3.5 border-2 border-zinc-400 border-t-transparent rounded-full animate-spin" />
            <span>Connecting to Google...</span>
          </>
        ) : (
          <>
            <GoogleLogo />
            <span>{label}</span>
          </>
        )}
      </button>

      {/* Google Account Chooser Modal (Demo / Local Mode) */}
      {chooserOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="pro-card rounded-xl max-w-sm w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-md bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                  <GoogleLogo />
                </div>
                <div>
                  <h3 className="text-sm font-display font-bold text-zinc-100">
                    Choose a Google Account
                  </h3>
                  <p className="text-[11px] font-mono text-zinc-500">
                    to continue to HackMate
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setChooserOpen(false)}
                className="text-zinc-500 hover:text-zinc-300 p-1"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              {DEMO_GOOGLE_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  disabled={loading}
                  onClick={() => handleSelectDemoAccount(acc)}
                  className="w-full p-3 rounded-md bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 hover:border-zinc-700 flex items-center justify-between text-left transition-colors group"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-zinc-100 truncate">{acc.name}</p>
                    <p className="text-[11px] font-mono text-zinc-400 truncate">{acc.email}</p>
                    <p className="text-[10px] font-mono text-orange-400 mt-0.5">{acc.subtitle}</p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-600 group-hover:text-zinc-200 flex-shrink-0" />
                </button>
              ))}
            </div>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-zinc-800" />
              <span className="px-2.5 text-[10px] font-mono text-zinc-500">
                or use another Google email
              </span>
              <div className="flex-grow border-t border-zinc-800" />
            </div>

            <form onSubmit={handleCustomGoogleSubmit} className="space-y-2.5">
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Full name (e.g. Kabir Mehta)"
                className="w-full rounded-md border border-zinc-800 bg-zinc-950 text-zinc-100 placeholder-zinc-600 py-2 px-3 text-xs font-mono focus:border-zinc-600 outline-none"
              />
              <input
                type="email"
                value={customEmail}
                onChange={(e) => setCustomEmail(e.target.value)}
                placeholder="yourname@gmail.com"
                className="w-full rounded-md border border-zinc-800 bg-zinc-950 text-zinc-100 placeholder-zinc-600 py-2 px-3 text-xs font-mono focus:border-zinc-600 outline-none"
                required
              />
              {customError && (
                <p className="text-[11px] text-rose-400 font-medium">{customError}</p>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2 px-3 bg-zinc-100 hover:bg-white disabled:bg-zinc-800 text-zinc-950 disabled:text-zinc-500 font-semibold text-xs rounded-md transition-colors"
              >
                {loading ? 'Signing in...' : 'Continue with this Google Account'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default GoogleAuthButton;
