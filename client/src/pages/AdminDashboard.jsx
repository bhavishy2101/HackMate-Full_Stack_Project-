// ============================================================
// ADMIN DASHBOARD COMPONENT — Dark Zinc Design System
// ============================================================
import React, { useState, useEffect } from 'react';
import { BarChart3, ShieldCheck, Users, Check, X, CheckCircle, AlertTriangle, ExternalLink } from 'lucide-react';
import { adminAPI } from '../services/api';
import useDocumentTitle from '../hooks/useDocumentTitle';
import SkillsDemandChart from '../components/charts/SkillsDemandChart';
import HackathonsModeChart from '../components/charts/HackathonsModeChart';
import RecruitmentFunnelChart from '../components/charts/RecruitmentFunnelChart';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import ErrorBanner from '../components/common/ErrorBanner';
import { useToast } from '../context/ToastContext';
import { formatDate, extractApiError } from '../utils/helpers';

export const AdminDashboard = () => {
  useDocumentTitle('Admin Analytics & Moderation | HackMate');

  const { showSuccess, showError } = useToast();

  const [activeTab, setActiveTab] = useState('analytics');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [analyticsData, setAnalyticsData] = useState(null);
  const [pendingHackathons, setPendingHackathons] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [reportsList, setReportsList] = useState([]);

  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedHackathonId, setSelectedHackathonId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const fetchAdminData = async () => {
    setLoading(true);
    setError('');
    try {
      const [analyticsRes, pendingRes, usersRes, reportsRes] = await Promise.all([
        adminAPI.getAnalytics(),
        adminAPI.getPendingHackathons(),
        adminAPI.getUsers({ limit: 20 }),
        adminAPI.getReports(),
      ]);

      setAnalyticsData(analyticsRes.data.data);
      setPendingHackathons(pendingRes.data.data.hackathons || []);
      setUsersList(usersRes.data.data.users || []);
      setReportsList(reportsRes.data.data.reports || []);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleModerateHackathon = async (id, status, reason = '') => {
    try {
      await adminAPI.moderateHackathon(id, { status, rejectionReason: reason });
      showSuccess(`Hackathon ${status.toLowerCase()} successfully!`);
      setRejectModalOpen(false);
      setRejectionReason('');
      fetchAdminData();
    } catch (err) {
      showError(extractApiError(err));
    }
  };

  const handleResolveReport = async (reportId, status) => {
    try {
      await adminAPI.resolveReport(reportId, { status });
      showSuccess(`Report ${status.toLowerCase()}!`);
      fetchAdminData();
    } catch (err) {
      showError(extractApiError(err));
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton type="stat" count={4} />
        <LoadingSkeleton type="card" count={3} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* ── Top KPIs Banner ──────────────────────────────────── */}
      {analyticsData?.kpis && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="pro-card p-5 rounded-lg">
            <span className="text-xs font-mono text-zinc-500 block mb-1">
              Registered Participants
            </span>
            <span className="text-3xl font-display font-bold text-orange-400">
              {analyticsData.kpis.totalUsers}
            </span>
          </div>
          <div className="pro-card p-5 rounded-lg">
            <span className="text-xs font-mono text-zinc-500 block mb-1">
              Approved Hackathons
            </span>
            <span className="text-3xl font-display font-bold text-emerald-400">
              {analyticsData.kpis.totalHackathons}
            </span>
          </div>
          <div className="pro-card p-5 rounded-lg">
            <span className="text-xs font-mono text-zinc-500 block mb-1">
              Teams Formed
            </span>
            <span className="text-3xl font-display font-bold text-orange-400">
              {analyticsData.kpis.totalTeams}
            </span>
          </div>
          <div className="pro-card p-5 rounded-lg">
            <span className="text-xs font-mono text-zinc-500 block mb-1">
              Pending Moderations
            </span>
            <span className="text-3xl font-display font-bold text-amber-400">
              {pendingHackathons.length}
            </span>
          </div>
        </div>
      )}

      {error && <ErrorBanner message={error} onRetry={fetchAdminData} />}

      {/* ── Tabs Navigation ──────────────────────────────────── */}
      <div className="flex border-b border-zinc-800 space-x-6 text-sm font-semibold overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('analytics')}
          className={`pb-3 border-b-2 transition-colors inline-flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'analytics'
              ? 'border-orange-500 text-orange-400'
              : 'border-transparent text-zinc-400 hover:text-zinc-100'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          Aggregation Analytics &amp; Charts
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('moderation')}
          className={`pb-3 border-b-2 transition-colors inline-flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'moderation'
              ? 'border-orange-500 text-orange-400'
              : 'border-transparent text-zinc-400 hover:text-zinc-100'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          Moderation Queue
          {pendingHackathons.length > 0 && (
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
              {pendingHackathons.length}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className={`pb-3 border-b-2 transition-colors inline-flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'users'
              ? 'border-orange-500 text-orange-400'
              : 'border-transparent text-zinc-400 hover:text-zinc-100'
          }`}
        >
          <Users className="w-4 h-4" />
          Platform Governance ({reportsList.length} Reports)
        </button>
      </div>

      {/* ── TAB 1: Visualizations (Recharts) ──────────────────── */}
      {activeTab === 'analytics' && analyticsData && (
        <div className="space-y-8">
          <div className="pro-card rounded-xl p-6 sm:p-8 space-y-4">
            <div>
              <span className="text-xs font-mono font-semibold text-orange-400">
                MongoDB Aggregation: $unwind + $group + $sort
              </span>
              <h3 className="text-lg font-display font-bold text-zinc-100 mt-0.5">
                Top In-Demand vs. Available Technical Skills
              </h3>
              <p className="text-xs text-zinc-400">
                Comparing skills required by active teams against skills possessed by registered developers.
              </p>
            </div>
            <SkillsDemandChart
              inDemand={analyticsData.skillsChart?.inDemand}
              available={analyticsData.skillsChart?.available}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="pro-card rounded-xl p-6 sm:p-8 space-y-4">
              <div>
                <span className="text-xs font-mono font-semibold text-orange-400">
                  Event Modes
                </span>
                <h3 className="text-base font-display font-bold text-zinc-100 mt-0.5">
                  Hackathons by Mode (Online vs Offline vs Hybrid)
                </h3>
              </div>
              <HackathonsModeChart stats={analyticsData.hackathonStats} />
            </div>

            <div className="pro-card rounded-xl p-6 sm:p-8 space-y-4">
              <div>
                <span className="text-xs font-mono font-semibold text-orange-400">
                  Recruitment Throughput
                </span>
                <h3 className="text-base font-display font-bold text-zinc-100 mt-0.5">
                  Application Funnel &amp; Placement Rates
                </h3>
              </div>
              <RecruitmentFunnelChart
                applications={analyticsData.recruitmentFunnel?.applications}
                totalMembers={analyticsData.recruitmentFunnel?.totalMembers}
              />
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 2: Hackathon Moderation Queue ─────────────────── */}
      {activeTab === 'moderation' && (
        <div className="pro-card rounded-xl p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="text-xl font-display font-bold text-zinc-100">
              Pending Hackathon Submissions Queue
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Review event details, registration links, and legitimacy before publishing.
            </p>
          </div>

          {pendingHackathons.length === 0 ? (
            <div className="py-12 text-center text-zinc-500">
              <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
              <p className="font-semibold text-sm text-zinc-300">Moderation queue is clear</p>
              <p className="text-xs text-zinc-500 mt-1">
                All submitted hackathons have been reviewed.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingHackathons.map((h) => (
                <div
                  key={h._id}
                  className="p-5 rounded-lg border border-zinc-800 bg-surface-950/60 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 max-w-xl">
                    <div className="flex items-center gap-2">
                      <h4 className="font-display font-bold text-base text-zinc-100">{h.title}</h4>
                      <span className="px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-orange-500/10 text-orange-400 border border-orange-500/30">
                        {h.mode}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400">
                      Organizer: <strong className="text-zinc-200">{h.organizer}</strong> · Submitted by:{' '}
                      <strong className="text-zinc-200">{h.submittedBy?.name}</strong> ({h.submittedBy?.email})
                    </p>
                    <p className="text-xs text-zinc-400 line-clamp-2 mt-1">{h.description}</p>
                    <div className="pt-1 text-xs">
                      <a
                        href={h.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-orange-400 hover:text-orange-300 font-mono underline"
                      >
                        Official Website URL
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end md:self-center">
                    <button
                      type="button"
                      onClick={() => handleModerateHackathon(h._id, 'Approved')}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-md transition-colors flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedHackathonId(h._id);
                        setRejectModalOpen(true);
                      }}
                      className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs rounded-md transition-colors flex items-center gap-1.5"
                    >
                      <X className="w-3.5 h-3.5" />
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── TAB 3: Platform Governance & Reports ──────────────── */}
      {activeTab === 'users' && (
        <div className="space-y-8">
          <div className="pro-card rounded-xl p-6 sm:p-8 space-y-4">
            <h2 className="text-lg font-display font-bold text-zinc-100 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              Open Incident Reports ({reportsList.length})
            </h2>

            {reportsList.length === 0 ? (
              <p className="text-xs font-mono text-zinc-500 py-4">No open reports.</p>
            ) : (
              <div className="space-y-3">
                {reportsList.map((r) => (
                  <div
                    key={r._id}
                    className="p-4 rounded-md bg-amber-500/5 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <span className="text-[11px] font-mono font-semibold text-amber-400 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30">
                        {r.targetType} Report
                      </span>
                      <p className="text-xs font-semibold text-zinc-200 mt-1.5">
                        Reason: "{r.reason}"
                      </p>
                      <span className="text-[11px] font-mono text-zinc-500">
                        Reported by: {r.reporterId?.name} ({r.reporterId?.email})
                      </span>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      <button
                        type="button"
                        onClick={() => handleResolveReport(r._id, 'Resolved')}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-md transition-colors"
                      >
                        Resolve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleResolveReport(r._id, 'Dismissed')}
                        className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold rounded-md border border-zinc-700 transition-colors"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pro-card rounded-xl p-6 sm:p-8 space-y-4">
            <h2 className="text-lg font-display font-bold text-zinc-100">
              User Directory ({usersList.length} displayed)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface-950 text-zinc-400 font-mono border-b border-zinc-800">
                  <tr>
                    <th className="py-2.5 px-3">Name</th>
                    <th className="py-2.5 px-3">Email</th>
                    <th className="py-2.5 px-3">Role</th>
                    <th className="py-2.5 px-3">College</th>
                    <th className="py-2.5 px-3">Availability</th>
                    <th className="py-2.5 px-3">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/80 text-zinc-300">
                  {usersList.map((u) => (
                    <tr key={u._id} className="hover:bg-zinc-900/60 transition-colors">
                      <td className="py-2.5 px-3 font-semibold text-zinc-100">{u.name}</td>
                      <td className="py-2.5 px-3 font-mono text-zinc-400">{u.email}</td>
                      <td className="py-2.5 px-3 capitalize font-mono">{u.role}</td>
                      <td className="py-2.5 px-3">{u.college || '—'}</td>
                      <td className="py-2.5 px-3 font-mono">{u.availability}</td>
                      <td className="py-2.5 px-3 font-mono text-zinc-400">{formatDate(u.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── Rejection Reason Modal ───────────────────────────── */}
      {rejectModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="pro-card rounded-xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-display font-bold text-zinc-100">Reject Hackathon Submission</h3>
            <textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Provide constructive reason for the submitter..."
              className="w-full rounded-md border border-zinc-800 bg-surface-950 text-zinc-100 placeholder-zinc-600 p-3 text-xs outline-none focus:border-rose-500"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectModalOpen(false)}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold rounded-md border border-zinc-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleModerateHackathon(selectedHackathonId, 'Rejected', rejectionReason)}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-md"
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
