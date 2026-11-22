// ============================================================
// ADMIN LAYOUT COMPONENT
// Enforces role: 'admin' access control.
// - If user is not authenticated: redirects to /login
// - If user.role !== 'admin': redirects to /dashboard with warning
// - If admin: renders Navbar with Admin Portal badge, content, and Footer
// ============================================================
import React from 'react';
import { Navigate, Outlet, Link, useLocation } from 'react-router-dom';
import { Crown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';

export const AdminLayout = () => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <div className="w-12 h-12 rounded-full border-4 border-purple-200 border-t-purple-600 animate-spin mb-4"></div>
        <p className="text-sm font-semibold text-gray-600">Checking admin privileges...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 w-full max-w-[100vw] overflow-x-hidden">
      <Navbar />

      {/* Admin Subheader Bar */}
      <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white py-3 px-4 sm:px-8 border-b border-purple-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Crown className="w-5 h-5 text-purple-300" />
            <div>
              <h2 className="text-sm font-extrabold tracking-tight">Admin Operations Console</h2>
              <p className="text-[11px] text-purple-200">
                MongoDB Aggregation Analytics • Hackathon Moderation • Platform Governance
              </p>
            </div>
          </div>
          <Link
            to="/dashboard"
            className="text-xs bg-white/10 hover:bg-white/20 text-white font-semibold px-3 py-1.5 rounded-lg transition-colors"
          >
            ← Participant View
          </Link>
        </div>
      </div>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default AdminLayout;

