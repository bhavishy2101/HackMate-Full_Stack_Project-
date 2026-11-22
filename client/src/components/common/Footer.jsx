// ============================================================
// FOOTER COMPONENT
// Features:
// - Clickable HackMate brand logo returning to "/"
// - Tagline and platform overview
// - Quick Links navigating to active working routes (/hackathons, /recruitment, etc.)
// - Clickable mailto: and tel: links for direct communication
// - Dynamic copyright year (new Date().getFullYear())
// - Zero dead '#' links
// ============================================================
import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-gray-300 border-t border-gray-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* ── Brand Column ─────────────────────────────────── */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center text-white font-bold text-xl shadow-md group-hover:scale-105 transition-transform">
                H
              </div>
              <span className="font-extrabold text-2xl tracking-tight text-white">
                HackMate
              </span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed">
              Find your dream hackathon team, fill critical skill gaps, discover prestigious events, and build something amazing together.
            </p>
            <div className="flex items-center gap-3 text-sm text-gray-400">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Platform Active & Moderated</span>
            </div>
          </div>

          {/* ── Platform Links ───────────────────────────────── */}
          <div>
            <h3 className="text-white font-bold text-sm uppercase tracking-wider mb-4">
              Explore Platform
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/hackathons" className="hover:text-white transition-colors">
                  Upcoming Hackathons
                </Link>
              </li>
              <li>
                <Link to="/recruitment" className="hover:text-white transition-colors">
                  Recruitment Board
                </Link>
              </li>
              <li>
                <Link to="/find-teammates" className="hover:text-white transition-colors">
                  Smart Teammate Matching
                </Link>
              </li>
              <li>
                <Link to="/submit-hackathon" className="hover:text-white transition-colors">
                  Submit an Event
                </Link>
              </li>
              <li>
                <Link to="/create-team" className="hover:text-white transition-colors">
                  Register a Team
                </Link>
              </li>
            </ul>
          </div>

          {/* ── Hackathons by Track ──────────────────────────── */}
          <div>
            <h3 className="text-white font-bold text-sm uppercase tracking-wider mb-4">
              Popular Tracks
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/hackathons?q=AI%2FML" className="hover:text-white transition-colors">
                  Artificial Intelligence & ML
                </Link>
              </li>
              <li>
                <Link to="/hackathons?q=Web3" className="hover:text-white transition-colors">
                  Web3 & Blockchain
                </Link>
              </li>
              <li>
                <Link to="/hackathons?q=FinTech" className="hover:text-white transition-colors">
                  FinTech & Open Banking
                </Link>
              </li>
              <li>
                <Link to="/hackathons?q=HealthTech" className="hover:text-white transition-colors">
                  Healthcare & BioTech
                </Link>
              </li>
              <li>
                <Link to="/hackathons?mode=Online" className="hover:text-white transition-colors">
                  Online & Virtual Hackathons
                </Link>
              </li>
            </ul>
          </div>

          {/* ── Contact & Support ────────────────────────────── */}
          <div>
            <h3 className="text-white font-bold text-sm uppercase tracking-wider mb-4">
              Get in Touch
            </h3>
            <p className="text-sm text-gray-400 mb-3">
              Need assistance finding a team or listing your college hackathon?
            </p>
            <div className="space-y-2 text-sm">
              <div>
                <span className="text-gray-500 block text-xs">Email:</span>
                <a
                  href="mailto:support@hackmate.dev"
                  className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
                >
                  support@hackmate.dev
                </a>
              </div>
              <div>
                <span className="text-gray-500 block text-xs">Support Hotline:</span>
                <a
                  href="tel:+919876543210"
                  className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
                >
                  +91 98765 43210
                </a>
              </div>
              <div className="pt-2 text-xs text-gray-500">
                Department of Computer Science & Engineering
                <br />CS1237 Full Stack Project
              </div>
            </div>
          </div>
        </div>

        {/* ── Bottom Bar: Dynamic Copyright & Standards ─────── */}
        <div className="pt-8 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-400 gap-4">
          <p>© {currentYear} HackMate. All rights reserved.</p>
          <div className="flex items-center space-x-6">
            <Link to="/hackathons" className="hover:text-gray-300 transition-colors">
              Browse Events
            </Link>
            <Link to="/recruitment" className="hover:text-gray-300 transition-colors">
              Find Teams
            </Link>
            <a
              href="mailto:support@hackmate.dev?subject=Feedback"
              className="hover:text-gray-300 transition-colors"
            >
              Feedback
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

