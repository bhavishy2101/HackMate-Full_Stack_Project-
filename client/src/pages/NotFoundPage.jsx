// ============================================================
// 404 NOT FOUND PAGE COMPONENT
// Catch-all route (*) handler.
// Renders clean visual error illustration with working
// navigation buttons back to Home or Hackathon Explorer.
// ============================================================
import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home, ArrowLeft } from 'lucide-react';
import useDocumentTitle from '../hooks/useDocumentTitle';

export const NotFoundPage = () => {
  useDocumentTitle('404 Page Not Found');

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 py-16">
      <div className="w-20 h-20 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400 mb-6 shadow-sm">
        <Compass className="w-10 h-10" />
      </div>
      <h1 className="text-6xl sm:text-7xl font-black text-zinc-100 tracking-tight mb-3">
        404
      </h1>
      <h2 className="text-xl sm:text-2xl font-bold text-zinc-200 mb-2">
        Page Not Found
      </h2>
      <p className="text-sm sm:text-base text-zinc-400 max-w-md mx-auto mb-8 leading-relaxed">
        The page you are looking for does not exist, was moved, or requires different access permissions.
      </p>

      <div className="flex flex-col sm:flex-row items-center gap-3">
        <Link
          to="/"
          className="w-full sm:w-auto px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm rounded-md shadow-sm transition-all flex items-center justify-center gap-1.5"
        >
          <Home className="w-4 h-4" />
          Return to Home
        </Link>
        <Link
          to="/hackathons"
          className="w-full sm:w-auto px-6 py-3 bg-surface-900 hover:bg-zinc-950 text-zinc-300 font-bold text-sm rounded-md border border-zinc-800 shadow-sm transition-colors"
        >
          Explore Hackathons
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;

