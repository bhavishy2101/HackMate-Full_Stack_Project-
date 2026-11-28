// ============================================================
// FOOTER COMPONENT — Dark Zinc Design System
// ============================================================
import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative z-10 bg-surface-900 text-zinc-400 border-t border-zinc-800/80 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* ── Brand Column ─────────────────────────────────── */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-lg bg-zinc-100 text-zinc-950 flex items-center justify-center font-mono font-bold text-sm tracking-tighter group-hover:bg-orange-500 group-hover:text-white transition-all duration-200">
                HM
              </div>
              <span className="font-display font-bold text-base tracking-tight text-zinc-100">
                HackMate
              </span>
            </Link>
            <p className="text-sm text-zinc-500 leading-relaxed">
              Find your dream hackathon team, fill critical skill gaps, discover prestigious events, and build something amazing together.
            </p>
            <div className="flex items-center gap-2 text-xs font-mono text-zinc-500">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
              Platform Active &amp; Moderated
            </div>
          </div>

          {/* ── Platform Links ───────────────────────────────── */}
          <div>
            <h3 className="text-zinc-200 font-mono text-xs uppercase tracking-wider mb-4">Explore Platform</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/hackathons"       className="hover:text-zinc-100 transition-colors">Upcoming Hackathons</Link></li>
              <li><Link to="/recruitment"      className="hover:text-zinc-100 transition-colors">Recruitment Board</Link></li>
              <li><Link to="/find-teammates"   className="hover:text-zinc-100 transition-colors">Smart Teammate Matching</Link></li>
              <li><Link to="/submit-hackathon" className="hover:text-zinc-100 transition-colors">Submit an Event</Link></li>
              <li><Link to="/create-team"      className="hover:text-zinc-100 transition-colors">Register a Team</Link></li>
            </ul>
          </div>

          {/* ── Hackathons by Track ──────────────────────────── */}
          <div>
            <h3 className="text-zinc-200 font-mono text-xs uppercase tracking-wider mb-4">Popular Tracks</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/hackathons?q=AI%2FML" className="hover:text-zinc-100 transition-colors">
                  Artificial Intelligence &amp; ML
                </Link>
              </li>
              <li>
                <Link to="/hackathons?q=Web3" className="hover:text-zinc-100 transition-colors">
                  Web3 &amp; Blockchain
                </Link>
              </li>
              <li>
                <Link to="/hackathons?q=FinTech" className="hover:text-zinc-100 transition-colors">
                  FinTech &amp; Open Banking
                </Link>
              </li>
              <li>
                <Link to="/hackathons?q=HealthTech" className="hover:text-zinc-100 transition-colors">
                  Healthcare &amp; BioTech
                </Link>
              </li>
              <li>
                <Link to="/hackathons?mode=Online" className="hover:text-zinc-100 transition-colors">
                  Online &amp; Virtual Hackathons
                </Link>
              </li>
            </ul>
          </div>

          {/* ── Contact & Support ────────────────────────────── */}
          <div>
            <h3 className="text-zinc-200 font-mono text-xs uppercase tracking-wider mb-4">Get in Touch</h3>
            <p className="text-sm text-zinc-500 mb-3">
              Need assistance finding a team or listing your college hackathon?
            </p>
            <div className="space-y-2 text-sm">
              <div>
                <span className="text-zinc-600 block text-xs font-mono">Email:</span>
                <a
                  href="mailto:support@hackmate.dev"
                  className="text-orange-400 hover:text-orange-300 font-medium transition-colors"
                >
                  support@hackmate.dev
                </a>
              </div>
              <div>
                <span className="text-zinc-600 block text-xs font-mono">Support Hotline:</span>
                <a
                  href="tel:+919876543210"
                  className="text-orange-400 hover:text-orange-300 font-medium transition-colors"
                >
                  +91 98765 43210
                </a>
              </div>
              <div className="pt-2 text-xs text-zinc-600 font-mono">
                Department of Computer Science &amp; Engineering
                <br />CS1237 Full Stack Project
              </div>
            </div>
          </div>
        </div>

        {/* ── Bottom Bar: Dynamic Copyright & Standards ─────── */}
        <div className="pt-8 border-t border-zinc-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-500 font-mono gap-4">
          <p>© {currentYear} HackMate. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/hackathons" className="hover:text-zinc-300 transition-colors">Browse Events</Link>
            <Link to="/recruitment" className="hover:text-zinc-300 transition-colors">Find Teams</Link>
            <a href="mailto:support@hackmate.dev?subject=Feedback" className="hover:text-zinc-300 transition-colors">Feedback</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
