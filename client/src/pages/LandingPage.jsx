// ============================================================
// LANDING PAGE COMPONENT
// Features:
// - Modern Hero section with dual CTAs ("Explore Hackathons" & "Find Teammates")
// - Live Platform Metrics banner (hackathons, users, teams formed)
// - "How HackMate Works" 3-step interactive visual progression
// - Featured upcoming hackathons preview grid
// - Testimonials / Student success highlights
// - Call to action bottom banner
// ============================================================
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { hackathonsAPI } from '../services/api';
import HackathonCard from '../components/cards/HackathonCard';
import LoadingSkeleton from '../components/common/LoadingSkeleton';

export const LandingPage = () => {
  useDocumentTitle('Find Your Team. Build Something Amazing.');

  const [featuredHackathons, setFeaturedHackathons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await hackathonsAPI.getAll({ limit: 3, eventStatus: 'Upcoming' });
        setFeaturedHackathons(res.data.data.hackathons || []);
      } catch (err) {
        console.error('Failed to load featured hackathons:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div className="space-y-16 sm:space-y-24">
      {/* ── 1. Hero Section ──────────────────────────────────── */}
      <section className="relative pt-6 pb-12 sm:pt-12 sm:pb-20 text-center max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold mb-6">
          <span className="w-2 h-2 rounded-full bg-indigo-600 animate-ping"></span>
          Smart India Hackathon 2026 & ETHIndia Applications Open
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-gray-900 leading-tight mb-6">
          Find Your Team. <br />
          <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            Build Something Amazing.
          </span>
        </h1>

        <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto mb-8 leading-relaxed">
          The centralized full-stack platform connecting solo developers, UI/UX designers, and domain specialists into balanced, hackathon-winning teams.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/hackathons"
            className="w-full sm:w-auto px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 transition-all hover:scale-105"
          >
            Explore Hackathons →
          </Link>
          <Link
            to="/find-teammates"
            className="w-full sm:w-auto px-8 py-3.5 bg-white hover:bg-gray-50 text-gray-800 font-bold rounded-lg border border-gray-200 shadow-sm transition-all flex items-center justify-center gap-2"
          >
            Smart Match Teammates
          </Link>
        </div>

        {/* Live Metrics Row */}
        <div className="mt-14 grid grid-cols-2 sm:grid-cols-4 gap-4 p-6 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div>
            <div className="text-2xl sm:text-3xl font-black text-indigo-600">50+</div>
            <div className="text-xs text-gray-500 font-medium">Curated Hackathons</div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-purple-600">1,200+</div>
            <div className="text-xs text-gray-500 font-medium">Active Developers</div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-emerald-600">350+</div>
            <div className="text-xs text-gray-500 font-medium">Teams Formed</div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-amber-500">₹25L+</div>
            <div className="text-xs text-gray-500 font-medium">Prize Pools Listed</div>
          </div>
        </div>
      </section>

      {/* ── 2. How HackMate Works (3-Step Progression) ───────── */}
      <section className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-600 mb-2">
            Structured Workflow
          </h2>
          <h3 className="text-3xl font-extrabold text-gray-900">
            How HackMate Solves Solo Participation
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm relative group hover:border-indigo-200 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 font-black text-xl flex items-center justify-center mb-4">
              1
            </div>
            <h4 className="text-lg font-bold text-gray-900 mb-2">
              Discover & Filter Events
            </h4>
            <p className="text-sm text-gray-600 leading-relaxed">
              Browse approved hackathons by mode (Online, Offline, Hybrid), tech tracks (AI/ML, Web3, FinTech), registration deadlines, and college nodal centers.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm relative group hover:border-purple-200 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 font-black text-xl flex items-center justify-center mb-4">
              2
            </div>
            <h4 className="text-lg font-bold text-gray-900 mb-2">
              Smart Compatibility Matching
            </h4>
            <p className="text-sm text-gray-600 leading-relaxed">
              Our 5-factor weighted algorithm analyzes skill complementarity (40%), shared hackathon interest (25%), role compatibility (15%), and availability to recommend perfect teammates.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm relative group hover:border-emerald-200 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 font-black text-xl flex items-center justify-center mb-4">
              3
            </div>
            <h4 className="text-lg font-bold text-gray-900 mb-2">
              Recruit & Chat in Real Time
            </h4>
            <p className="text-sm text-gray-600 leading-relaxed">
              Send tailored pitch applications, review incoming candidates as team leader, and collaborate instantly via authenticated Socket.IO chat rooms.
            </p>
          </div>
        </div>
      </section>

      {/* ── 3. Featured Upcoming Hackathons ───────────────────── */}
      <section className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-600 mb-1">
              Top Competitions
            </h2>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
              Featured Upcoming Hackathons
            </h3>
          </div>
          <Link
            to="/hackathons"
            className="text-sm font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
          >
            Browse all events →
          </Link>
        </div>

        {loading ? (
          <LoadingSkeleton type="card" count={3} />
        ) : featuredHackathons.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredHackathons.map((h) => (
              <HackathonCard key={h._id} hackathon={h} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-2xl border border-gray-100 p-8">
            <p className="text-gray-500 text-sm">No upcoming hackathons right now. Submit one below!</p>
            <Link
              to="/submit-hackathon"
              className="inline-block mt-4 px-5 py-2.5 bg-indigo-600 text-white font-semibold text-sm rounded-xl"
            >
              Submit Hackathon
            </Link>
          </div>
        )}
      </section>

      {/* ── 4. Call to Action Banner ──────────────────────────── */}
      <section className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-purple-900 rounded-3xl p-8 sm:p-14 text-white text-center relative overflow-hidden shadow-xl">
        <div className="relative z-10 max-w-2xl mx-auto space-y-4">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Ready to Build Your Winning Team?
          </h2>
          <p className="text-indigo-200 text-sm sm:text-base">
            Create your developer profile in under 2 minutes, showcase your tech stack, and get matched with active hackathon teams today.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="w-full sm:w-auto px-8 py-3.5 bg-white text-indigo-900 font-extrabold rounded-xl shadow-lg hover:bg-gray-100 transition-colors"
            >
              Get Started for Free
            </Link>
            <Link
              to="/recruitment"
              className="w-full sm:w-auto px-8 py-3.5 bg-indigo-700/60 hover:bg-indigo-700 text-white font-bold rounded-xl border border-indigo-400/40 transition-colors"
            >
              View Open Team Positions
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;

