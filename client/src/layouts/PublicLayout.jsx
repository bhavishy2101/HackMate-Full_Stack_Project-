// ============================================================
// PUBLIC LAYOUT COMPONENT
// Standard layout for public pages (Landing, Login, Hackathons list, etc.)
// Includes Navbar, main container with responsive padding, and Footer.
// Enforces max-w-[100vw] and overflow-x-hidden to prevent mobile overflow.
// ============================================================
import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import ErrorBoundary from '../components/common/ErrorBoundary';

export const PublicLayout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 w-full max-w-[100vw] overflow-x-hidden">
      <Navbar />
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  );
};

export default PublicLayout;

