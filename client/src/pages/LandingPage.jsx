// ============================================================
// LANDING PAGE - Minimal Electric Studio Blue & White Design
// Inspired by studio&more and BeLanguageSchool:
// Calm, stress-free, generous whitespace, pill CTAs, Talina display
// ============================================================
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { hackathonsAPI } from '../services/api';
import HackathonCard from '../components/cards/HackathonCard';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import useScrollReveal from '../hooks/useScrollReveal';

export const LandingPage = () => {
  useDocumentTitle('HackMate | Find Your Team. Build Something Amazing.');
  const [featuredHackathons, setFeaturedHackathons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scrollY, setScrollY] = useState(0);
  useScrollReveal([loading]);

  useEffect(() => {
    let rafId = null;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        setScrollY(window.scrollY || 0);
        rafId = null;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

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
    <div className="space-y-20 pb-8 animate-slide-up">
      {/* ── 1. Studio Blue Minimal Hero ──────────────────────── */}
      <section className="relative overflow-hidden rounded-3xl bg-[#312E81] text-white px-7 py-14 sm:px-14 sm:py-20 shadow-xl shadow-[#312E81]/15">
        {/* Subtle sculptural background typography */}
        <div
          className="pointer-events-none select-none absolute -right-8 -bottom-10 font-talina font-extrabold text-[12rem] sm:text-[18rem] leading-none text-white/[0.08] tracking-tighter"
          aria-hidden="true"
        >
          &amp;
        </div>

        <div className="relative z-10 max-w-2xl space-y-6">
          <p className="text-xs sm:text-sm font-medium text-white/80 tracking-wide">
            Minimal · Stress-free · Built for student builders
          </p>

          <h1 className="font-talina text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.06] text-white">
            Find your squad.
            <br />
            Build what matters.
          </h1>

          <p className="text-sm sm:text-base text-white/85 max-w-lg leading-relaxed">
            No noisy Discord threads or messy spreadsheets. Discover verified college hackathons and match with teammates who complement your skills.
          </p>

          {/* Clean Pill CTAs */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/hackathons"
              className="magnetic-btn px-6 py-3 rounded-full bg-white text-[#312E81] hover:bg-indigo-50 font-semibold text-sm inline-flex items-center gap-2 shadow-sm transition-all"
              data-cursor="EVENTS"
            >
              Explore Hackathons <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/find-teammates"
              className="magnetic-btn px-6 py-3 rounded-full border border-white/40 text-white hover:bg-white/10 font-medium text-sm inline-flex items-center gap-2 transition-all"
              data-cursor="MATCH"
            >
              Find Teammates
            </Link>
          </div>

          {/* Calm Metric Strip */}
          <div className="pt-6 border-t border-white/20 flex flex-wrap gap-8 text-sm">
            <div>
              <div className="font-talina text-2xl font-bold">48+</div>
              <div className="text-xs text-white/75">Verified Events</div>
            </div>
            <div>
              <div className="font-talina text-2xl font-bold">1,240+</div>
              <div className="text-xs text-white/75">Active Builders</div>
            </div>
            <div>
              <div className="font-talina text-2xl font-bold">312+</div>
              <div className="text-xs text-white/75">Teams Formed</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Dedicated Non-Overlapping Scroll-Sliding HACKATHON Band ── */}
      <div className="overflow-hidden py-3 border-y border-indigo-100 select-none" aria-hidden="true">
        <div
          className="whitespace-nowrap font-talina font-extrabold uppercase tracking-tight text-indigo-900/15 text-4xl sm:text-6xl leading-none transition-transform duration-150 ease-out will-change-transform"
          style={{ transform: `translate3d(${Math.max(-220, 80 - scrollY * 0.25)}px, 0, 0)` }}
        >
          HACKATHON &nbsp;·&nbsp; HACKATHON &nbsp;·&nbsp; HACKATHON &nbsp;·&nbsp; HACKATHON
        </div>
      </div>

      {/* ── 2. Scroll-Reveal Talina Kinetic Statement ─────────── */}
      <section className="scroll-reveal flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <span className="text-xs font-medium text-slate-500 block mb-1">
            Curated campus &amp; online competitions
          </span>
          <h2 className="font-talina text-3xl sm:text-4xl font-extrabold tracking-tight text-[#312E81]">
            Search and Find Opportunities
          </h2>
        </div>
        <Link
          to="/hackathons"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#312E81] hover:bg-[#1E1B4B] text-white text-xs font-semibold shadow-sm transition-colors self-start sm:self-auto"
        >
          Browse All Events <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </section>

      {/* ── 3. Simple, Stress-Free Workflow Cards ─────────────── */}
      <section className="space-y-6 scroll-reveal">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-950">How HackMate Works</h2>
          <p className="text-sm text-slate-500 mt-1">Four simple steps from solo builder to hackathon team.</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              num: '01',
              title: 'Find a Hackathon',
              desc: 'Browse upcoming college and online hackathons with clear dates, prizes, and team rules.',
              cta: 'Explore Events',
              to: '/hackathons',
            },
            {
              num: '02',
              title: 'Match by Skills',
              desc: 'Filter builders by frontend, backend, AI/ML, or design to fill your exact skill gaps.',
              cta: 'Find Teammates',
              to: '/find-teammates',
            },
            {
              num: '03',
              title: 'Join or Recruit',
              desc: 'Apply to open team roles or publish your own squad listing in under a minute.',
              cta: 'Recruitment Board',
              to: '/recruitment',
            },
            {
              num: '04',
              title: 'Host & Submit',
              desc: 'Organizing a campus hackathon? Submit it for quick verification and reach builders.',
              cta: 'Submit Event',
              to: '/submit-hackathon',
            },
          ].map(({ num, title, desc, cta, to }) => (
            <Link
              key={num}
              to={to}
              className="pro-card rounded-2xl p-6 group flex flex-col justify-between bg-white"
            >
              <div>
                <span className="inline-block text-xs font-mono font-bold text-[#312E81] bg-indigo-50 px-2.5 py-1 rounded-full mb-4">
                  {num}
                </span>
                <h3 className="font-display text-base font-bold text-slate-950 mb-2 group-hover:text-[#312E81] transition-colors">
                  {title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">{desc}</p>
              </div>
              <div className="mt-6 pt-3 border-t border-slate-100 text-xs font-semibold text-[#312E81] inline-flex items-center gap-1">
                {cta} <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── 4. Featured Upcoming Hackathons ─────────────────── */}
      <section className="scroll-reveal space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="text-xs font-semibold text-[#312E81] uppercase tracking-wider block mb-1">
              Upcoming
            </span>
            <h2 className="font-display text-2xl font-bold text-slate-950">
              Featured Hackathons
            </h2>
          </div>
          <Link
            to="/hackathons"
            className="text-xs font-semibold text-[#312E81] hover:text-[#1E1B4B] inline-flex items-center gap-1 transition-colors"
            data-cursor="EXPLORE"
          >
            View all events <ArrowRight className="w-3.5 h-3.5" />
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
          <div className="text-center py-12 pro-card rounded-2xl p-8">
            <p className="text-slate-600 text-sm">No upcoming hackathons right now. Submit one below!</p>
            <Link
              to="/submit-hackathon"
              className="inline-block mt-4 px-5 py-2.5 rounded-full text-xs font-semibold text-white bg-[#312E81] hover:bg-[#1E1B4B] transition-colors"
            >
              Submit Hackathon
            </Link>
          </div>
        )}
      </section>

      {/* ── 5. Calm Studio Blue CTA Banner ──────────────────── */}
      <section className="scroll-reveal rounded-3xl bg-[#312E81] text-white p-8 sm:p-14 text-center shadow-lg shadow-[#312E81]/15">
        <div className="max-w-xl mx-auto space-y-4">
          <h2 className="font-talina text-2xl sm:text-4xl font-extrabold tracking-tight">
            Ready to build your winning team?
          </h2>
          <p className="text-white/85 text-sm sm:text-base">
            Create your developer profile in under 2 minutes and connect with builders ready to ship.
          </p>
          <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/register"
              className="magnetic-btn w-full sm:w-auto px-7 py-3 rounded-full text-[#312E81] bg-white hover:bg-indigo-50 font-semibold text-sm transition-colors"
              data-cursor="START"
            >
              Get Started Free
            </Link>
            <Link
              to="/recruitment"
              className="magnetic-btn w-full sm:w-auto px-7 py-3 rounded-full text-white border border-white/40 hover:bg-white/10 font-medium text-sm transition-colors"
              data-cursor="SQUADS"
            >
              View Open Roles
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
