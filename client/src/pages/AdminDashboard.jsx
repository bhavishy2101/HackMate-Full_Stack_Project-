// ============================================================
// ADMIN DASHBOARD COMPONENT - Light Monochrome Design System
// Descriptive analytics, moderation queue, incident governance,
// and searchable user directory.
// ============================================================
import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart3,
  ShieldCheck,
  Users,
  Check,
  X,
  CheckCircle,
  AlertTriangle,
  ExternalLink,
  RefreshCw,
  Calendar,
  MapPin,
  Trophy,
  Search,
  Layers,
  Activity,
  FileWarning,
  Sparkles,
  Clock,
} from 'lucide-react';
import { adminAPI } from '../services/api';
import useDocumentTitle from '../hooks/useDocumentTitle';
import SkillsDemandChart from '../components/charts/SkillsDemandChart';
import HackathonsModeChart from '../components/charts/HackathonsModeChart';
import RecruitmentFunnelChart from '../components/charts/RecruitmentFunnelChart';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import ErrorBanner from '../components/common/ErrorBanner';
import { useToast } from '../context/ToastContext';
import { formatDate, extractApiError, getInitials } from '../utils/helpers';

const REJECTION_PRESETS = [
  'Official website URL is broken or could not be verified.',
  'Event dates, eligibility, or prize details are incomplete.',
  'Duplicate submission of an already listed hackathon.',
  'Submission does not meet HackMate community guidelines.',
];

export const AdminDashboard = () => {
  useDocumentTitle('Admin Console & Governance | HackMate');

  const { showSuccess, showError } = useToast();

  const [activeTab, setActiveTab] = useState('analytics');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [lastSyncedAt, setLastSyncedAt] = useState(null);

  const [analyticsData, setAnalyticsData] = useState(null);
  const [pendingHackathons, setPendingHackathons] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [usersTotal, setUsersTotal] = useState(0);
  const [reportsList, setReportsList] = useState([]);

  // Filters & search
  const [moderationSearch, setModerationSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');

  // Rejection modal
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedHackathon, setSelectedHackathon] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const fetchAdminData = async (isManualRefresh = false) => {
    if (isManualRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError('');
    try {
      const [analyticsRes, pendingRes, usersRes, reportsRes] = await Promise.all([
        adminAPI.getAnalytics(),
        adminAPI.getPendingHackathons(),
        adminAPI.getUsers({ limit: 30 }),
        adminAPI.getReports(),
      ]);

      setAnalyticsData(analyticsRes.data.data);
      setPendingHackathons(pendingRes.data.data.hackathons || []);
      setUsersList(usersRes.data.data.users || []);
      setUsersTotal(
        usersRes.data.data.pagination?.total ?? (usersRes.data.data.users || []).length
      );
      setReportsList(reportsRes.data.data.reports || []);
      setLastSyncedAt(new Date());
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleModerateHackathon = async (id, status, reason = '') => {
    try {
      await adminAPI.moderateHackathon(id, { status, rejectionReason: reason });
      showSuccess(`Hackathon ${status.toLowerCase()} successfully.`);
      setRejectModalOpen(false);
      setSelectedHackathon(null);
      setRejectionReason('');
      fetchAdminData(true);
    } catch (err) {
      showError(extractApiError(err));
    }
  };

  const handleResolveReport = async (reportId, status) => {
    try {
      await adminAPI.resolveReport(reportId, { status });
      showSuccess(`Report marked as ${status.toLowerCase()}.`);
      fetchAdminData(true);
    } catch (err) {
      showError(extractApiError(err));
    }
  };

  // Derived analytics insights
  const insights = useMemo(() => {
    if (!analyticsData) return null;

    const inDemand = analyticsData.skillsChart?.inDemand || [];
    const available = analyticsData.skillsChart?.available || [];
    const availMap = new Map(available.map((item) => [item.skill, item.available]));

    const skillGaps = inDemand
      .map((item) => {
        const supply = availMap.get(item.skill) || 0;
        return {
          skill: item.skill,
          demand: item.demand,
          supply,
          gap: item.demand - supply,
        };
      })
      .sort((a, b) => b.gap - a.gap)
      .slice(0, 5);

    const apps = analyticsData.recruitmentFunnel?.applications || [];
    const getAppCount = (status) => apps.find((a) => a._id === status)?.count || 0;
    const accepted = getAppCount('Accepted');
    const pendingApps = getAppCount('Pending');
    const rejected = getAppCount('Rejected');
    const totalApps = accepted + pendingApps + rejected;
    const acceptanceRate = totalApps > 0 ? Math.round((accepted / totalApps) * 100) : 0;

    return {
      skillGaps,
      accepted,
      pendingApps,
      rejected,
      totalApps,
      acceptanceRate,
      totalMembers: analyticsData.recruitmentFunnel?.totalMembers || 0,
    };
  }, [analyticsData]);

  const filteredPending = useMemo(() => {
    const q = moderationSearch.trim().toLowerCase();
    if (!q) return pendingHackathons;
    return pendingHackathons.filter(
      (h) =>
        h.title?.toLowerCase().includes(q) ||
        h.organizer?.toLowerCase().includes(q) ||
        h.submittedBy?.name?.toLowerCase().includes(q) ||
        h.mode?.toLowerCase().includes(q)
    );
  }, [pendingHackathons, moderationSearch]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return usersList.filter((u) => {
      const matchesRole = userRoleFilter === 'all' || u.role === userRoleFilter;
      const matchesQuery =
        !q ||
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.college?.toLowerCase().includes(q) ||
        u.skills?.some((s) => s.name?.toLowerCase().includes(q));
      return matchesRole && matchesQuery;
    });
  }, [usersList, userSearch, userRoleFilter]);

  if (loading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton type="stat" count={4} />
        <LoadingSkeleton type="card" count={3} />
      </div>
    );
  }

  const totalActionItems = pendingHackathons.length + reportsList.length;

  return (
    <div className="space-y-8 view-section">
      {/* ── Command Header ───────────────────────────────────── */}
      <div className="pro-card rounded-xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-indigo-700 text-white">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              ADMIN OPERATIONS
            </span>
            <span className="text-[11px] font-mono text-zinc-500 border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 rounded-full">
              {totalActionItems === 0
                ? 'All queues clear'
                : `${totalActionItems} item${totalActionItems === 1 ? '' : 's'} awaiting review`}
            </span>
            {lastSyncedAt && (
              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-zinc-500">
                <Clock className="w-3 h-3" />
                Synced {lastSyncedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-zinc-950">
            Platform Analytics, Moderation &amp; Governance
          </h1>
          <p className="text-sm text-zinc-600 max-w-2xl leading-relaxed">
            Monitor real-time MongoDB aggregation telemetry, vet community-submitted hackathons before publication, resolve incident reports, and audit registered builder accounts.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start lg:self-center">
          <button
            type="button"
            onClick={() => fetchAdminData(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-950 text-xs font-mono font-semibold transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Syncing...' : 'Refresh Telemetry'}
          </button>
          {pendingHackathons.length > 0 && (
            <button
              type="button"
              onClick={() => setActiveTab('moderation')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-mono font-semibold transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Review Queue ({pendingHackathons.length})
            </button>
          )}
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={() => fetchAdminData()} />}

      {/* ── Descriptive KPI Grid ─────────────────────────────── */}
      {analyticsData?.kpis && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="pro-card p-5 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                Registered Participants
              </span>
              <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center">
                <Users className="w-4 h-4 text-indigo-700" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-display font-bold text-zinc-950">
                {analyticsData.kpis.totalUsers}
              </span>
              <span className="text-[11px] font-mono text-zinc-500">builders</span>
            </div>
            <p className="text-xs text-zinc-500 leading-snug">
              Active participant profiles indexed for skill-based teammate matching.
            </p>
          </div>

          <div className="pro-card p-5 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                Approved Hackathons
              </span>
              <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center">
                <Layers className="w-4 h-4 text-indigo-700" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-display font-bold text-zinc-950">
                {analyticsData.kpis.totalHackathons}
              </span>
              <span className="text-[11px] font-mono text-zinc-500">live events</span>
            </div>
            <p className="text-xs text-zinc-500 leading-snug">
              Verified competitions visible in the public Hackathon Explorer.
            </p>
          </div>

          <div className="pro-card p-5 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                Teams Formed
              </span>
              <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center">
                <Activity className="w-4 h-4 text-indigo-700" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-display font-bold text-zinc-950">
                {analyticsData.kpis.totalTeams}
              </span>
              <span className="text-[11px] font-mono text-zinc-500">
                · {insights?.totalMembers || 0} placed
              </span>
            </div>
            <p className="text-xs text-zinc-500 leading-snug">
              Active squads recruiting via the Recruitment Board ({insights?.acceptanceRate || 0}% accept rate).
            </p>
          </div>

          <div className="pro-card p-5 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                Action Queue
              </span>
              <div className="w-8 h-8 rounded-lg bg-indigo-700 text-white flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-display font-bold text-zinc-950">
                {totalActionItems}
              </span>
              <span className="text-[11px] font-mono text-zinc-500">pending</span>
            </div>
            <p className="text-xs text-zinc-500 leading-snug">
              {pendingHackathons.length} hackathon submission{pendingHackathons.length === 1 ? '' : 's'} &amp; {reportsList.length} open report{reportsList.length === 1 ? '' : 's'}.
            </p>
          </div>
        </div>
      )}

      {/* ── Tabs Navigation ──────────────────────────────────── */}
      <div className="flex border-b border-zinc-200 space-x-6 text-sm font-semibold overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('analytics')}
          className={`pb-3 border-b-2 transition-colors inline-flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'analytics'
              ? 'border-indigo-700 text-indigo-700'
              : 'border-transparent text-zinc-500 hover:text-zinc-950'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          Telemetry &amp; Charts
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('moderation')}
          className={`pb-3 border-b-2 transition-colors inline-flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'moderation'
              ? 'border-indigo-700 text-indigo-700'
              : 'border-transparent text-zinc-500 hover:text-zinc-950'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          Moderation Queue
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
              pendingHackathons.length > 0
                ? 'bg-indigo-700 text-white'
                : 'bg-zinc-100 text-zinc-600 border border-zinc-200'
            }`}
          >
            {pendingHackathons.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('reports')}
          className={`pb-3 border-b-2 transition-colors inline-flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'reports'
              ? 'border-indigo-700 text-indigo-700'
              : 'border-transparent text-zinc-500 hover:text-zinc-950'
          }`}
        >
          <FileWarning className="w-4 h-4" />
          Incident Reports
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
              reportsList.length > 0
                ? 'bg-indigo-700 text-white'
                : 'bg-zinc-100 text-zinc-600 border border-zinc-200'
            }`}
          >
            {reportsList.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className={`pb-3 border-b-2 transition-colors inline-flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'users'
              ? 'border-indigo-700 text-indigo-700'
              : 'border-transparent text-zinc-500 hover:text-zinc-950'
          }`}
        >
          <Users className="w-4 h-4" />
          User Directory ({usersTotal})
        </button>
      </div>

      {/* ── TAB 1: Telemetry & Visualizations ─────────────────── */}
      {activeTab === 'analytics' && analyticsData && (
        <div className="space-y-8">
          {/* Skills Demand vs Supply + Gap Insight */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2 pro-card rounded-xl p-6 sm:p-8 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-mono font-semibold text-zinc-500 uppercase tracking-wider">
                    MongoDB Pipeline · $unwind + $group + $sort
                  </span>
                  <h3 className="text-lg font-display font-bold text-zinc-950 mt-0.5">
                    Top In-Demand vs. Available Technical Skills
                  </h3>
                  <p className="text-xs text-zinc-600 mt-0.5">
                    Compares skills requested on active team postings against skills listed on participant profiles.
                  </p>
                </div>
              </div>
              <SkillsDemandChart
                inDemand={analyticsData.skillsChart?.inDemand}
                available={analyticsData.skillsChart?.available}
              />
            </div>

            <div className="pro-card rounded-xl p-6 space-y-5">
              <div>
                <span className="text-[11px] font-mono font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-700" />
                  Skill Supply Gap Analysis
                </span>
                <h3 className="text-base font-display font-bold text-zinc-950 mt-1">
                  Where Teams Need More Talent
                </h3>
                <p className="text-xs text-zinc-600 mt-0.5">
                  Positive delta indicates more teams are recruiting for a skill than developers currently offering it.
                </p>
              </div>

              {insights?.skillGaps?.length > 0 ? (
                <div className="space-y-3">
                  {insights.skillGaps.map((item) => (
                    <div
                      key={item.skill}
                      className="p-3 rounded-lg bg-indigo-50/40 border border-indigo-100 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-xs font-mono font-bold text-zinc-950">{item.skill}</p>
                        <p className="text-[11px] text-zinc-500 font-mono">
                          {item.demand} team{item.demand === 1 ? '' : 's'} need · {item.supply} dev{item.supply === 1 ? '' : 's'} have
                        </p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold ${
                          item.gap > 0
                            ? 'bg-indigo-700 text-white'
                            : 'bg-zinc-200 text-zinc-800'
                        }`}
                      >
                        {item.gap > 0 ? `+${item.gap} gap` : item.gap === 0 ? 'Balanced' : `${item.gap} surplus`}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs font-mono text-zinc-500 py-6 text-center">
                  Not enough skill records to compute gaps yet.
                </p>
              )}
            </div>
          </div>

          {/* Mode Distribution & Recruitment Funnel */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="pro-card rounded-xl p-6 sm:p-8 space-y-5">
              <div>
                <span className="text-[11px] font-mono font-semibold text-zinc-500 uppercase tracking-wider">
                  Event Distribution
                </span>
                <h3 className="text-base font-display font-bold text-zinc-950 mt-0.5">
                  Hackathons by Mode &amp; Approval Status
                </h3>
                <p className="text-xs text-zinc-600 mt-0.5">
                  Breakdown of Online, Offline, and Hybrid hackathons across moderation states.
                </p>
              </div>

              <HackathonsModeChart stats={analyticsData.hackathonStats} />

              {analyticsData.hackathonStats?.length > 0 && (
                <div className="overflow-x-auto border border-zinc-200 rounded-lg">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-zinc-50 text-zinc-600 font-mono border-b border-zinc-200">
                      <tr>
                        <th className="py-2 px-3">Status</th>
                        <th className="py-2 px-3">Online</th>
                        <th className="py-2 px-3">Offline</th>
                        <th className="py-2 px-3">Hybrid</th>
                        <th className="py-2 px-3 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 text-zinc-700 font-mono">
                      {analyticsData.hackathonStats.map((row) => (
                        <tr key={row.status || 'Unknown'}>
                          <td className="py-2 px-3 font-semibold text-zinc-950">{row.status || 'Unknown'}</td>
                          <td className="py-2 px-3">{row.online || 0}</td>
                          <td className="py-2 px-3">{row.offline || 0}</td>
                          <td className="py-2 px-3">{row.hybrid || 0}</td>
                          <td className="py-2 px-3 text-right font-bold text-zinc-950">{row.total || 0}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="pro-card rounded-xl p-6 sm:p-8 space-y-5">
              <div>
                <span className="text-[11px] font-mono font-semibold text-zinc-500 uppercase tracking-wider">
                  Recruitment Throughput
                </span>
                <h3 className="text-base font-display font-bold text-zinc-950 mt-0.5">
                  Application Funnel &amp; Placement Conversion
                </h3>
                <p className="text-xs text-zinc-600 mt-0.5">
                  Tracks how participant applications convert into confirmed team memberships.
                </p>
              </div>

              <RecruitmentFunnelChart
                applications={analyticsData.recruitmentFunnel?.applications}
                totalMembers={analyticsData.recruitmentFunnel?.totalMembers}
              />

              <div className="grid grid-cols-3 gap-3 pt-1">
                <div className="p-3 rounded-lg bg-indigo-50/40 border border-indigo-100">
                  <span className="text-[10px] font-mono uppercase text-zinc-500 block">Total Apps</span>
                  <span className="text-lg font-display font-bold text-zinc-950">{insights?.totalApps || 0}</span>
                </div>
                <div className="p-3 rounded-lg bg-indigo-50/40 border border-indigo-100">
                  <span className="text-[10px] font-mono uppercase text-zinc-500 block">Accept Rate</span>
                  <span className="text-lg font-display font-bold text-zinc-950">{insights?.acceptanceRate || 0}%</span>
                </div>
                <div className="p-3 rounded-lg bg-indigo-50/40 border border-indigo-100">
                  <span className="text-[10px] font-mono uppercase text-zinc-500 block">Pending</span>
                  <span className="text-lg font-display font-bold text-zinc-950">{insights?.pendingApps || 0}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 2: Hackathon Moderation Queue ─────────────────── */}
      {activeTab === 'moderation' && (
        <div className="pro-card rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-display font-bold text-zinc-950">
                Pending Hackathon Submissions Queue (FIFO)
              </h2>
              <p className="text-xs text-zinc-600 mt-1">
                Verify organizer authenticity, official registration URL, dates, and prize/team details before publishing to the explorer.
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={moderationSearch}
                onChange={(e) => setModerationSearch(e.target.value)}
                placeholder="Filter by title, organizer, mode..."
                className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-zinc-300 bg-zinc-50 text-zinc-950 placeholder-zinc-400 outline-none focus:border-indigo-700 focus:bg-white transition-colors"
              />
            </div>
          </div>

          {filteredPending.length === 0 ? (
            <div className="py-14 text-center border border-dashed border-zinc-300 rounded-xl bg-zinc-50/70">
              <CheckCircle className="w-10 h-10 text-indigo-700 mx-auto mb-2.5" />
              <p className="font-semibold text-sm text-indigo-700">
                {pendingHackathons.length === 0
                  ? 'Moderation queue is clear'
                  : 'No submissions match your filter'}
              </p>
              <p className="text-xs text-zinc-500 mt-1 max-w-md mx-auto">
                {pendingHackathons.length === 0
                  ? 'All community-submitted hackathons have been reviewed. New submissions will appear here in oldest-first order.'
                  : 'Try clearing your search filter to see all pending submissions.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredPending.map((h) => (
                <div
                  key={h._id}
                  className="p-5 sm:p-6 rounded-xl border border-zinc-200 bg-white hover:border-zinc-400 transition-colors space-y-4"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="space-y-2 max-w-3xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-display font-bold text-lg text-zinc-950">{h.title}</h4>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-indigo-700 text-white">
                          {h.mode}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-zinc-100 text-zinc-700 border border-zinc-200">
                          Submitted {formatDate(h.createdAt)}
                        </span>
                      </div>

                      <p className="text-xs text-zinc-600">
                        Organizer: <strong className="text-zinc-950">{h.organizer}</strong> · Submitter:{' '}
                        <strong className="text-zinc-950">{h.submittedBy?.name || 'Unknown'}</strong>{' '}
                        {h.submittedBy?.email && (
                          <span className="font-mono text-zinc-500">({h.submittedBy.email})</span>
                        )}
                        {h.submittedBy?.college && (
                          <span className="text-zinc-500"> · {h.submittedBy.college}</span>
                        )}
                      </p>

                      <p className="text-xs text-zinc-700 leading-relaxed">{h.description}</p>
                    </div>

                    <div className="flex items-center gap-2 self-start lg:self-center flex-shrink-0">
                      <button
                        type="button"
                        onClick={() => handleModerateHackathon(h._id, 'Approved')}
                        className="px-4 py-2 bg-indigo-700 hover:bg-indigo-800 text-white font-semibold text-xs rounded-lg transition-colors inline-flex items-center gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Approve &amp; Publish
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedHackathon(h);
                          setRejectionReason('');
                          setRejectModalOpen(true);
                        }}
                        className="px-4 py-2 bg-white hover:bg-zinc-100 text-zinc-950 font-semibold text-xs rounded-lg border border-zinc-300 transition-colors inline-flex items-center gap-1.5"
                      >
                        <X className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    </div>
                  </div>

                  {/* Metadata Strip */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-zinc-200 text-xs">
                    <div className="flex items-center gap-2 text-zinc-600">
                      <Calendar className="w-3.5 h-3.5 text-zinc-500 flex-shrink-0" />
                      <span>
                        Event:{' '}
                        <strong className="text-indigo-700">
                          {h.startDate ? formatDate(h.startDate) : 'TBD'}
                          {h.endDate ? ` – ${formatDate(h.endDate)}` : ''}
                        </strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-zinc-600">
                      <MapPin className="w-3.5 h-3.5 text-zinc-500 flex-shrink-0" />
                      <span>
                        Location: <strong className="text-indigo-700">{h.location || h.mode || 'Remote'}</strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-zinc-600">
                      <Trophy className="w-3.5 h-3.5 text-zinc-500 flex-shrink-0" />
                      <span>
                        Prize Pool: <strong className="text-indigo-700">{h.prizePool || 'Not specified'}</strong>
                      </span>
                    </div>
                    <div className="flex items-center justify-start lg:justify-end">
                      {h.officialUrl ? (
                        <a
                          href={h.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-zinc-950 hover:text-zinc-700 font-mono font-semibold underline"
                        >
                          Verify Official Website
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="font-mono text-zinc-400">No URL provided</span>
                      )}
                    </div>
                  </div>

                  {/* Themes / Tags */}
                  {h.themes?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {h.themes.map((theme) => (
                        <span
                          key={theme}
                          className="px-2 py-0.5 rounded text-[11px] font-mono bg-zinc-100 text-zinc-700 border border-zinc-200"
                        >
                          #{theme}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── TAB 3: Incident Reports ───────────────────────────── */}
      {activeTab === 'reports' && (
        <div className="pro-card rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-display font-bold text-zinc-950 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-indigo-700" />
                Open Incident Reports ({reportsList.length})
              </h2>
              <p className="text-xs text-zinc-600 mt-1">
                Investigate flagged users, teams, or hackathon listings. Resolving logs your admin ID as the reviewer.
              </p>
            </div>
          </div>

          {reportsList.length === 0 ? (
            <div className="py-14 text-center border border-dashed border-zinc-300 rounded-xl bg-zinc-50/70">
              <CheckCircle className="w-10 h-10 text-indigo-700 mx-auto mb-2.5" />
              <p className="font-semibold text-sm text-indigo-700">No open incident reports</p>
              <p className="text-xs text-zinc-500 mt-1">
                All community moderation flags have been resolved or dismissed.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {reportsList.map((r) => (
                <div
                  key={r._id}
                  className="p-5 rounded-xl bg-indigo-50/40 border border-indigo-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-mono font-bold text-white px-2.5 py-0.5 rounded bg-zinc-950">
                        {r.targetType} Report
                      </span>
                      {r.targetId && (
                        <span className="text-[11px] font-mono text-zinc-500">
                          Target ID: {r.targetId}
                        </span>
                      )}
                      {r.createdAt && (
                        <span className="text-[11px] font-mono text-zinc-500">
                          · Filed {formatDate(r.createdAt)}
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-zinc-950">
                      &ldquo;{r.reason}&rdquo;
                    </p>
                    {r.description && (
                      <p className="text-xs text-zinc-600">{r.description}</p>
                    )}
                    <p className="text-[11px] font-mono text-zinc-500">
                      Reported by: {r.reporterId?.name || 'Anonymous'}{' '}
                      {r.reporterId?.email ? `(${r.reporterId.email})` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => handleResolveReport(r._id, 'Resolved')}
                      className="px-3.5 py-2 bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-semibold rounded-lg transition-colors"
                    >
                      Mark Resolved
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResolveReport(r._id, 'Dismissed')}
                      className="px-3.5 py-2 bg-white hover:bg-zinc-100 text-zinc-800 text-xs font-semibold rounded-lg border border-zinc-300 transition-colors"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── TAB 4: User Directory ─────────────────────────────── */}
      {activeTab === 'users' && (
        <div className="pro-card rounded-xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-display font-bold text-zinc-950">
                User Directory ({filteredUsers.length} of {usersTotal})
              </h2>
              <p className="text-xs text-zinc-600 mt-0.5">
                Audit registered accounts, roles, college affiliations, top technical skills, and availability.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search name, email, skill, college..."
                  className="w-full sm:w-64 pl-8 pr-3 py-2 text-xs rounded-lg border border-zinc-300 bg-zinc-50 text-zinc-950 placeholder-zinc-400 outline-none focus:border-indigo-700 focus:bg-white transition-colors"
                />
              </div>

              <select
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                aria-label="Filter users by role"
                className="px-3 py-2 text-xs font-mono rounded-lg border border-zinc-300 bg-zinc-50 text-zinc-950 outline-none focus:border-indigo-700"
              >
                <option value="all">All Roles</option>
                <option value="participant">Participants</option>
                <option value="admin">Admins</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto border border-zinc-200 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 text-zinc-600 font-mono border-b border-zinc-200">
                <tr>
                  <th className="py-3 px-4">Builder</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">College / Org</th>
                  <th className="py-3 px-4">Top Skills</th>
                  <th className="py-3 px-4">Availability</th>
                  <th className="py-3 px-4">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 text-zinc-700 bg-white">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center font-mono text-zinc-500">
                      No matching users found.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => (
                    <tr key={u._id} className="hover:bg-zinc-50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-indigo-700 text-white font-mono font-bold text-[11px] flex items-center justify-center flex-shrink-0">
                            {getInitials(u.name)}
                          </div>
                          <div>
                            <div className="font-semibold text-zinc-950">{u.name}</div>
                            <div className="font-mono text-[11px] text-zinc-500">{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[11px] font-mono capitalize ${
                            u.role === 'admin'
                              ? 'bg-indigo-700 text-white font-semibold'
                              : 'bg-zinc-100 text-zinc-700 border border-zinc-200'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-zinc-700">{u.college || '—'}</td>
                      <td className="py-3 px-4">
                        {u.skills?.length > 0 ? (
                          <div className="flex flex-wrap gap-1 max-w-[220px]">
                            {u.skills.slice(0, 3).map((s, idx) => (
                              <span
                                key={`${u._id}-${s.name || idx}`}
                                className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-zinc-100 text-zinc-800 border border-zinc-200"
                              >
                                {s.name || s}
                              </span>
                            ))}
                            {u.skills.length > 3 && (
                              <span className="text-[10px] font-mono text-zinc-500">
                                +{u.skills.length - 3}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-zinc-400 font-mono">None listed</span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono text-zinc-700">
                        {u.availability || 'Flexible'}
                      </td>
                      <td className="py-3 px-4 font-mono text-zinc-500 whitespace-nowrap">
                        {formatDate(u.createdAt)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Rejection Reason Modal ───────────────────────────── */}
      {rejectModalOpen && (
        <div className="fixed inset-0 z-50 bg-zinc-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="pro-card rounded-xl max-w-md w-full p-6 space-y-4 shadow-2xl bg-white">
            <div>
              <h3 className="text-base font-display font-bold text-zinc-950">
                Reject Hackathon Submission
              </h3>
              {selectedHackathon && (
                <p className="text-xs text-zinc-500 mt-0.5">
                  Event: <strong className="text-indigo-700">{selectedHackathon.title}</strong>
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <span className="text-[11px] font-mono text-zinc-500 block">Quick presets:</span>
              <div className="flex flex-wrap gap-1.5">
                {REJECTION_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setRejectionReason(preset)}
                    className="text-left text-[11px] px-2.5 py-1 rounded border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-zinc-700 transition-colors"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Provide a constructive reason for the submitter..."
              className="w-full rounded-lg border border-zinc-300 bg-zinc-50 text-zinc-950 placeholder-zinc-400 p-3 text-xs outline-none focus:border-indigo-700 focus:bg-white"
            />

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setRejectModalOpen(false);
                  setSelectedHackathon(null);
                }}
                className="px-4 py-2 bg-white hover:bg-zinc-100 text-zinc-800 text-xs font-semibold rounded-lg border border-zinc-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() =>
                  handleModerateHackathon(selectedHackathon?._id, 'Rejected', rejectionReason)
                }
                className="px-4 py-2 bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-semibold rounded-lg"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
