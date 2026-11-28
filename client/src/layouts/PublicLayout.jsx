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
import CustomCursor from '../components/common/CustomCursor';
import BackgroundMotionCanvas from '../components/common/BackgroundMotionCanvas';
import useCardMotion from '../hooks/useCardMotion';

export const PublicLayout = () => {
  useCardMotion();
  return (
    <div className="min-h-screen flex flex-col bg-dot-matrix text-zinc-100 w-full max-w-[100vw] overflow-x-hidden">
      <CustomCursor />
      <BackgroundMotionCanvas />

      {/* Floating parallax architectural badges */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden hidden lg:block">
        <div data-parallax="0.03" className="absolute top-28 left-[4%] px-2.5 py-1 rounded border border-zinc-800/80 bg-zinc-950/70 font-mono text-[10px] text-zinc-500 animate-float-slow">
          {'<MatchEngine score="0.94" />'}
        </div>
        <div data-parallax="-0.04" className="absolute top-[42%] right-[3%] px-2.5 py-1 rounded border border-zinc-800/80 bg-zinc-950/70 font-mono text-[10px] text-orange-500/70 animate-float-reverse">
          WS://socket.io/squad-sync
        </div>
        <div data-parallax="0.025" className="absolute bottom-24 left-[6%] px-2.5 py-1 rounded border border-zinc-800/80 bg-zinc-950/70 font-mono text-[10px] text-zinc-500 animate-float-reverse">
          [React, Node, PyTorch]
        </div>
      </div>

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

export default PublicLayout;

