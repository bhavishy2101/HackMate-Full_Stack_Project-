// ============================================================
// LANDING PAGE — Dark-zinc editorial split hero
// 7/5 column grid, SVG matching diagram, compatibility sandbox,
// 4-card workflow matrix, system architecture strip
// ============================================================
import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Plus } from 'lucide-react';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { hackathonsAPI } from '../services/api';
import HackathonCard from '../components/cards/HackathonCard';
import LoadingSkeleton from '../components/common/LoadingSkeleton';

// Interactive Compatibility Score Sandbox
const ScoreSandbox = () => {
  const [vals, setVals] = useState({ s: 92, h: 100, r: 80, l: 75, a: 85 });

  const score = Math.round(vals.s * 0.40 + vals.h * 0.25 + vals.r * 0.15 + vals.l * 0.10 + vals.a * 0.10);
  const scoreColor = score >= 80 ? 'text-orange-400' : score >= 60 ? 'text-emerald-400' : 'text-zinc-400';

  const set = (k) => (e) => setVals((v) => ({ ...v, [k]: Number(e.target.value) }));

  const sliders = [
    { k: 's', label: 'Skill Complementarity', weight: '0.40', full: true },
    { k: 'h', label: 'Hackathon Overlap',      weight: '0.25', full: true },
    { k: 'r', label: 'Role Fit',               weight: '0.15', full: true },
    { k: 'l', label: 'Location',               weight: '0.10', full: false },
    { k: 'a', label: 'Availability',           weight: '0.10', full: false },
  ];

  return (
    <div className="pro-card tilt-card rounded-xl p-5 shadow-xl">
      <div className="flex items-center justify-between pb-4 border-b border-zinc-800/80">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-xs font-mono text-zinc-400">Matching Weights</span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400">Sec 6.5</span>
          </div>
          <h2 className="font-display text-sm font-bold text-zinc-100">Compatibility Score Sandbox</h2>
        </div>
        <div className="text-right">
          <span className="text-[10px] font-mono text-zinc-500 block">Output Score</span>
          <span className={`font-mono text-2xl font-bold ${scoreColor}`}>{score}%</span>
        </div>
      </div>

      <div className="my-3 px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 font-mono text-[11px] text-zinc-500 flex items-center justify-between">
        <span>Score = 0.40S + 0.25H + 0.15R + 0.10L + 0.10A</span>
        <span className="text-emerald-500">● deterministic</span>
      </div>

      <div className="space-y-3 text-xs">
        {sliders.filter(sl => sl.full).map(({ k, label, weight }) => (
          <div key={k}>
            <div className="flex justify-between mb-1">
              <span className="text-zinc-300">{label} <span className="text-zinc-500 font-mono">({weight})</span></span>
              <span className="font-mono text-zinc-100">{vals[k]}%</span>
            </div>
            <input type="range" min="0" max="100" value={vals[k]} onChange={set(k)} className="w-full" data-cursor="FILTER" />
          </div>
        ))}
        <div className="grid grid-cols-2 gap-3 pt-1">
          {sliders.filter(sl => !sl.full).map(({ k, label, weight }) => (
            <div key={k}>
              <div className="flex justify-between mb-1">
                <span className="text-zinc-400">{label} <span className="font-mono text-zinc-600">({weight})</span></span>
                <span className="font-mono text-zinc-200">{vals[k]}%</span>
              </div>
              <input type="range" min="0" max="100" value={vals[k]} onChange={set(k)} className="w-full" data-cursor="FILTER" />
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs">
        <span className="text-zinc-500">Prioritizes missing skills over duplicates</span>
        <Link to="/find-teammates" className="text-zinc-200 hover:text-orange-400 font-medium flex items-center gap-1 transition-colors" data-cursor="APPLY">
          Apply to Directory <ArrowRight className="w-3 h-3" />
        </Link>
      </div>
    </div>
  );
};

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
    <div className="space-y-16 animate-slide-up">

      {/* ── 1. Editorial Split Hero ─────────────────────────── */}
      <section className="grid lg:grid-cols-12 gap-10 items-start pt-2">

        {/* Left Column */}
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-zinc-900/90 border border-zinc-800 text-zinc-400 text-xs font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
            Built for student developers &amp; hackathon squads
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-zinc-100 leading-[1.12]">
            Find compatible teammates.<br />
            <span className="text-zinc-400">Ship winning hackathon projects.</span>
          </h1>

          <p className="text-base text-zinc-400 max-w-xl leading-relaxed">
            HackMate replaces scattered Discord servers and spreadsheet signups with one structured workspace. Discover verified events, match with builders who fill your skill gaps, and manage recruitment cleanly.
          </p>

          {/* CTA Row */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/find-teammates"
              className="magnetic-btn px-5 py-2.5 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-sm flex items-center gap-2 transition-all shadow-sm"
              data-cursor="START"
            >
              Browse Teammates <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/hackathons"
              className="magnetic-btn px-5 py-2.5 rounded-lg bg-surface-900 hover:bg-zinc-800 text-zinc-200 font-medium text-sm border border-zinc-800 flex items-center gap-2 transition-all"
              data-cursor="EVENTS"
            >
              Explore Hackathons
            </Link>
            <Link
              to="/create-team"
              className="px-4 py-2.5 rounded-lg text-zinc-400 hover:text-zinc-100 font-medium text-sm flex items-center gap-1.5 transition-colors"
              data-cursor="CREATE"
            >
              <Plus className="w-4 h-4 text-orange-500" /> Post Open Role
            </Link>
          </div>

          {/* SVG Skill-Complementarity Flow Diagram */}
          <div className="pro-card tilt-card rounded-xl p-4 max-w-xl overflow-hidden">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Live Skill-Complementarity Graph
              </span>
              <span className="text-[10px] font-mono text-zinc-600">Hover nodes to inspect</span>
            </div>
            <svg viewBox="0 0 520 128" className="w-full h-auto overflow-visible">
              {/* Flow Connectors */}
              <line x1="90" y1="64" x2="260" y2="64" stroke="#3F3F46" strokeWidth="1.5" className="svg-flow-line" />
              <line x1="260" y1="64" x2="430" y2="32" stroke="#F97316" strokeWidth="1.5" className="svg-flow-line" />
              <line x1="260" y1="64" x2="430" y2="96" stroke="#10B981" strokeWidth="1.5" className="svg-flow-line" />

              {/* Left Node: Event */}
              <g className="cursor-pointer transition-transform hover:scale-105">
                <rect x="10" y="38" width="110" height="52" rx="8" fill="#09090B" stroke="#27272A" strokeWidth="1.5" />
                <text x="65" y="60" textAnchor="middle" fill="#A1A1AA" fontFamily="JetBrains Mono" fontSize="9">EVENT</text>
                <text x="65" y="75" textAnchor="middle" fill="#FAFAFA" fontFamily="Inter" fontWeight="600" fontSize="11">SIH 2026</text>
              </g>

              {/* Center Hub */}
              <g>
                <circle cx="260" cy="64" r="34" fill="#111114" stroke="#F97316" strokeWidth="1.5" strokeDasharray="4 3" className="animate-orbit" style={{ transformOrigin: '260px 64px' }} />
                <circle cx="260" cy="64" r="24" fill="#18181B" stroke="#3F3F46" strokeWidth="1" />
                <text x="260" y="61" textAnchor="middle" fill="#F97316" fontFamily="JetBrains Mono" fontWeight="700" fontSize="10">0.40S+</text>
                <text x="260" y="73" textAnchor="middle" fill="#A1A1AA" fontFamily="JetBrains Mono" fontSize="8">MATCH</text>
              </g>

              {/* Top Right: Frontend Builder */}
              <g className="cursor-pointer transition-transform hover:scale-105">
                <rect x="380" y="10" width="130" height="44" rx="8" fill="#09090B" stroke="#27272A" strokeWidth="1.5" />
                <circle cx="396" cy="32" r="4" fill="#F97316" />
                <text x="408" y="29" fill="#FAFAFA" fontFamily="Inter" fontWeight="600" fontSize="10">Aarav (React)</text>
                <text x="408" y="42" fill="#71717A" fontFamily="JetBrains Mono" fontSize="9">Frontend Lead</text>
              </g>

              {/* Bottom Right: AI/ML */}
              <g className="cursor-pointer transition-transform hover:scale-105">
                <rect x="380" y="74" width="130" height="44" rx="8" fill="#09090B" stroke="#27272A" strokeWidth="1.5" />
                <circle cx="396" cy="96" r="4" fill="#10B981" />
                <text x="408" y="93" fill="#FAFAFA" fontFamily="Inter" fontWeight="600" fontSize="10">Priya (PyTorch)</text>
                <text x="408" y="106" fill="#71717A" fontFamily="JetBrains Mono" fontSize="9">96.5% Match</text>
              </g>
            </svg>
          </div>

          {/* KPI Bar */}
          <div className="grid grid-cols-3 gap-6 pt-4 border-t border-zinc-800/80 max-w-lg">
            {[
              { val: '48', label: 'Verified Events' },
              { val: '1,240', label: 'Active Builders' },
              { val: '312', label: 'Teams Formed', accent: true },
            ].map(({ val, label, accent }) => (
              <div key={label}>
                <div className={`font-mono text-xl font-bold ${accent ? 'text-orange-500' : 'text-zinc-100'}`}>{val}</div>
                <div className="text-xs text-zinc-500 mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Score Sandbox */}
        <div className="lg:col-span-5">
          <ScoreSandbox />
        </div>
      </section>

      {/* ── 2. 4-Card User Workflow Matrix ──────────────────── */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div>
            <h2 className="font-display text-lg font-bold text-zinc-100">Core User Workflows</h2>
            <p className="text-xs text-zinc-500">Interactive modules mapped directly from the functional specification</p>
          </div>
          <span className="text-xs font-mono text-zinc-500 hidden sm:inline">01 — 04</span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              num: '01', role: 'Solo Builder', title: 'I Need a Team',
              desc: 'Create a developer profile, tag your tech stack, and filter participants attending the same hackathon.',
              cta: 'Open Teammate Directory', to: '/find-teammates', cursor: 'EXPLORE',
            },
            {
              num: '02', role: 'Team Leader', title: 'My Team Needs Skills',
              desc: 'Publish open positions for React, Backend, or AI/ML specialists with strict team-capacity enforcement.',
              cta: 'Open Recruitment Board', to: '/recruitment', cursor: 'RECRUIT',
            },
            {
              num: '03', role: 'Discovery', title: 'Explore Hackathons',
              desc: 'Filter upcoming events by city, online/offline mode, registration deadline, and team size rules.',
              cta: 'Browse Event Listings', to: '/hackathons', cursor: 'EVENTS',
            },
            {
              num: '04', role: 'Moderation', title: 'Submit an Event',
              desc: 'Submit external hackathons with official source links into the admin verification queue.',
              cta: 'Submit New Listing', to: '/submit-hackathon', cursor: 'SUBMIT',
            },
          ].map(({ num, role, title, desc, cta, to, cursor }) => (
            <Link
              key={num}
              to={to}
              className="pro-card tilt-card rounded-xl p-5 cursor-pointer group flex flex-col justify-between"
              data-cursor={cursor}
            >
              <div>
                <div className="flex items-center justify-between text-xs font-mono text-zinc-500 mb-3">
                  <span>{num} / {role.toUpperCase()}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-700 group-hover:text-orange-500 transition-colors" />
                </div>
                <h3 className="font-display text-sm font-bold text-zinc-100 mb-1.5">{title}</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">{desc}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-zinc-800/60 text-[11px] font-mono text-zinc-500 group-hover:text-zinc-200 transition-colors">
                {cta} →
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── 3. Featured Upcoming Hackathons ─────────────────── */}
      <section>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-zinc-800 pb-5 mb-6">
          <div>
            <span className="text-[10px] font-mono text-orange-400 uppercase tracking-wider block mb-1">Top Competitions</span>
            <h2 className="font-display text-xl font-bold text-zinc-100">Featured Upcoming Hackathons</h2>
          </div>
          <Link to="/hackathons" className="text-xs font-medium text-zinc-400 hover:text-orange-400 flex items-center gap-1 transition-colors" data-cursor="EXPLORE">
            Browse all events <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {loading ? (
          <LoadingSkeleton type="card" count={3} />
        ) : featuredHackathons.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {featuredHackathons.map((h) => (
              <HackathonCard key={h._id} hackathon={h} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 pro-card rounded-xl p-8">
            <p className="text-zinc-500 text-sm">No upcoming hackathons right now. Submit one below!</p>
            <Link to="/submit-hackathon" className="inline-block mt-4 px-5 py-2.5 rounded-md text-xs font-semibold text-zinc-950 bg-zinc-100 hover:bg-white transition-colors">
              Submit Hackathon
            </Link>
          </div>
        )}
      </section>

      {/* ── 4. System Architecture Strip ──────────────────── */}
      <section>
        <div className="pro-card rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-zinc-800 flex items-center justify-between bg-surface-850">
            <span className="text-xs font-mono font-semibold text-zinc-200 uppercase tracking-wider">System Architecture Specification</span>
            <span className="text-[11px] font-mono text-zinc-500">MERN + Socket.IO</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-y sm:divide-y-0 sm:divide-x divide-zinc-800/80 text-xs">
            {[
              { layer: 'Client',    tech: 'React + Vite' },
              { layer: 'Styling',   tech: 'Tailwind CSS' },
              { layer: 'API Server',tech: 'Node + Express' },
              { layer: 'Database',  tech: 'MongoDB Atlas' },
              { layer: 'Real-Time', tech: 'Socket.IO' },
              { layer: 'Security',  tech: 'JWT + bcrypt' },
            ].map(({ layer, tech }) => (
              <div key={layer} className="p-4">
                <div className="font-mono text-[10px] text-zinc-500 uppercase tracking-wider">{layer}</div>
                <div className="font-semibold text-zinc-200 mt-1">{tech}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 5. CTA Banner ───────────────────────────────────── */}
      <section className="pro-card rounded-xl p-8 sm:p-14 text-center border-orange-800/40">
        <div className="max-w-2xl mx-auto space-y-4">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-100">
            Ready to build your winning team?
          </h2>
          <p className="text-zinc-400 text-sm sm:text-base">
            Create your developer profile in under 2 minutes, showcase your tech stack, and get matched with active hackathon teams today.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/register" className="magnetic-btn w-full sm:w-auto px-8 py-3 rounded-lg text-zinc-950 bg-zinc-100 hover:bg-white font-semibold text-sm transition-colors" data-cursor="START">
              Get Started for Free
            </Link>
            <Link to="/recruitment" className="magnetic-btn w-full sm:w-auto px-8 py-3 rounded-lg text-zinc-200 bg-zinc-900 hover:bg-zinc-800 font-medium text-sm border border-zinc-800 transition-colors" data-cursor="SQUADS">
              View Open Team Positions
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
