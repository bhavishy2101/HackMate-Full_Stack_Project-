// ============================================================
// AUTH CONTEXT - Mock-aware
// ============================================================
// In MOCK MODE (VITE_USE_MOCK=true):
//   • On mount, reads the current user from localStorage via
//     getMockCurrentUser() instead of calling /api/auth/me
//   • login/register/logout delegate to authAPI (mockApi.js)
//     which handles localStorage persistence internally.
//
// In PRODUCTION MODE (VITE_USE_MOCK=false):
//   • Exactly the same behaviour as before - authAPI points to
//     the real Axios functions and the httpOnly cookie is used.
// ============================================================
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';

// Import the localStorage helper only in mock mode so we don't
// create a hard runtime dependency on mockApi in production builds.
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  // Synchronously initialize from localStorage in mock mode so there is ZERO flicker or false logged-out state
  const [user, setUser] = useState(() => {
    if (USE_MOCK) {
      try {
        const raw = localStorage.getItem('hackmate_demo_user');
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    }
    return null;
  });
  const [loading, setLoading] = useState(() => (USE_MOCK ? false : true));

  // ── On mount: check if a session already exists ───────────
  const checkAuth = useCallback(async () => {
    try {
      if (USE_MOCK) {
        const res = await authAPI.getMe();
        setUser(res.data.data.user);
      } else {
        const res = await authAPI.getMe();
        setUser(res.data.data.user);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();

    // Listen for session-expiry events fired by the axios interceptor (real mode)
    const handleExpiry = () => {
      localStorage.removeItem('hackmate_auth_token');
      setUser(null);
    };
    window.addEventListener('auth:expired', handleExpiry);
    return () => window.removeEventListener('auth:expired', handleExpiry);
  }, [checkAuth]);

  const persistToken = (res) => {
    const token = res?.data?.data?.token;
    if (token) {
      localStorage.setItem('hackmate_auth_token', token);
    }
  };

  // ── Login ─────────────────────────────────────────────────
  const login = async (credentials) => {
    const res = await authAPI.login(credentials);
    persistToken(res);
    setUser(res.data.data.user);
    return res.data;
  };

  // ── Register ──────────────────────────────────────────────
  const register = async (userData) => {
    const res = await authAPI.register(userData);
    persistToken(res);
    setUser(res.data.data.user);
    return res.data;
  };

  // ── Google Sign-In / Sign-Up ──────────────────────────────
  const googleLogin = async (googlePayload) => {
    const res = await authAPI.googleAuth(googlePayload);
    persistToken(res);
    setUser(res.data.data.user);
    return res.data;
  };

  // ── Logout ────────────────────────────────────────────────
  const logout = async () => {
    localStorage.removeItem('hackmate_auth_token');
    await authAPI.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, googleLogin, logout, checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook for consuming AuthContext throughout the app
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
