// ============================================================
// ADMIN LAYOUT COMPONENT
// Enforces role: 'admin' access control.
// - If user is not authenticated: redirects to /login
// - If user.role !== 'admin': redirects to /dashboard with warning
// - If admin: renders Navbar with Admin Portal badge, content, and Footer
// ============================================================
import React from 'react';
import { Navigate, Outlet, Link, useLocation } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import CustomCursor from '../components/common/CustomCursor';
import BackgroundMotionCanvas from '../components/common/BackgroundMotionCanvas';
import useCardMotion from '../hooks/useCardMotion';

export const AdminLayout = () => {
  const { user, loading } = useAuth();
  const location = useLocation();
  useCardMotion();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-dot-matrix">
        <div className="w-10 h-10 rounded-lg border-2 border-zinc-800 border-t-orange-500 animate-spin mb-4" />
        <p className="text-sm font-mono text-zinc-500">Checking admin privileges...</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (user.role !== 'admin') return <Navigate to="/dashboard" replace />;

  return (
    <div className="min-h-screen flex flex-col bg-dot-matrix text-zinc-100 w-full max-w-[100vw] overflow-x-hidden">
      <CustomCursor />
      <BackgroundMotionCanvas />
      <Navbar />

      {/* Admin Subheader */}
      <div className="relative z-10 bg-zinc-900 border-b border-zinc-800 py-2.5 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded bg-orange-500/15 border border-orange-800/60 flex items-center justify-center">
              <Shield className="w-3.5 h-3.5 text-orange-400" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-orange-400 uppercase tracking-wider">Admin Console · Protected Route</span>
              <p className="text-[11px] text-zinc-500 font-mono">
                Hackathon Moderation · Platform Analytics · Governance
              </p>
            </div>
          </div>
          <Link
            to="/dashboard"
            className="text-xs font-mono text-zinc-400 hover:text-zinc-200 px-3 py-1.5 rounded-md border border-zinc-800 hover:border-zinc-700 bg-zinc-900 hover:bg-zinc-800 transition-colors"
          >
            Participant View
          </Link>
        </div>
      </div>

      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default AdminLayout;

