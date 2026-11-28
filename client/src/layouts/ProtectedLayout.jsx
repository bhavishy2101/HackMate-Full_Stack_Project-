// ============================================================
// PROTECTED LAYOUT COMPONENT
// Enforces user authentication for private routes.
// - If AuthContext is loading: renders full-page loading spinner
// - If not authenticated: redirects to /login (preserving intended destination)
// - If authenticated: renders Navbar, responsive container, and Footer
// ============================================================
import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import ErrorBoundary from '../components/common/ErrorBoundary';
import CustomCursor from '../components/common/CustomCursor';
import BackgroundMotionCanvas from '../components/common/BackgroundMotionCanvas';
import useCardMotion from '../hooks/useCardMotion';

export const ProtectedLayout = () => {
  const { user, loading } = useAuth();
  const location = useLocation();
  useCardMotion();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-dot-matrix">
        <div className="w-10 h-10 rounded-lg border-2 border-zinc-800 border-t-orange-500 animate-spin mb-4" />
        <p className="text-sm font-mono text-zinc-500">Verifying session...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-dot-matrix text-zinc-100 w-full max-w-[100vw] overflow-x-hidden">
      <CustomCursor />
      <BackgroundMotionCanvas />
      <Navbar />
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  );
};

export default ProtectedLayout;

