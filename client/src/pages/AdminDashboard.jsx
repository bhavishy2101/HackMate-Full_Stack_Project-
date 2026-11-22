// ============================================================
// ADMIN DASHBOARD COMPONENT
// Features:
// - Role-based access: Admin Only
// - Top Platform KPIs (Total Users, Active Hackathons, Teams, Pending Reports)
// - Tab 1: Data Visualizations (Recharts powered by MongoDB Aggregation Pipelines)
//   * Top In-Demand vs Available Skills BarChart
//   * Hackathons by Mode Donut Chart
//   * Team Recruitment Funnel BarChart
// - Tab 2: Hackathon Moderation Queue (1-click Approve / Reject with reason)
// - Tab 3: Users Directory & Abuse Reports Resolution
// ============================================================
import React, { useState, useEffect } from 'react';
import { BarChart3, ShieldCheck, Users, AlertCircle, Check, X, CheckCircle, AlertTriangle } from 'lucide-react';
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
  useDocumentTitle('Admin Analytics & Moderation');

  const { showSuccess, showError } = useToast();

  const [activeTab, setActiveTab] = useState('analytics'); // 'analytics' | 'moderation' | 'users'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Analytics State
  const [analyticsData, setAnalyticsData] = useState(null);

  // Moderation Queue State
  const [pendingHackathons, setPendingHackathons] = useState([]);

  // Users & Reports State
  const [usersList, setUsersList] = useState([]);
  const [reportsList, setReportsList] = useState([]);

  // Rejection modal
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
          <div className="p-5 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
              Registered Participants
            </span>
            <span className="text-3xl font-black text-indigo-600">
              {analyticsData.kpis.totalUsers}
            </span>
          </div>
          <div className="p-5 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
              Approved Hackathons
            </span>
            <span className="text-3xl font-black text-emerald-600">
              {analyticsData.kpis.totalHackathons}
            </span>
          </div>
          <div className="p-5 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
              Teams Formed
            </span>
            <span className="text-3xl font-black text-purple-600">
              {analyticsData.kpis.totalTeams}
            </span>
          </div>
          <div className="p-5 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
              Pending Moderations
            </span>
            <span className="text-3xl font-black text-amber-500">
              {pendingHackathons.length}
            </span>
          </div>
        </div>
      )}

      {error && <ErrorBanner message={error} onRetry={fetchAdminData} />}

      {/* ── Tabs Navigation ──────────────────────────────────── */}
      <div className="flex border-b border-gray-200 space-x-6 text-sm font-semibold">
        <button
          type="button"
          onClick={() => setActiveTab('analytics')}
          className={`pb-3 border-b-2 transition-colors inline-flex items-center gap-2 ${
            activeTab === 'analytics'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          Aggregation Analytics & Charts
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('moderation')}
          className={`pb-3 border-b-2 transition-colors inline-flex items-center gap-2 ${
            activeTab === 'moderation'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          Moderation Queue
          {pendingHackathons.length > 0 && (
            <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-amber-500 text-white">
              {pendingHackathons.length}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className={`pb-3 border-b-2 transition-colors inline-flex items-center gap-2 ${
            activeTab === 'users'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          <Users className="w-4 h-4" />
          Platform Governance ({reportsList.length} Reports)
        </button>
      </div>

      {/* ── TAB 1: Visualizations (Recharts) ──────────────────── */}
      {activeTab === 'analytics' && analyticsData && (
        <div className="space-y-8">
          {/* Chart 1: Skills Demand */}
          <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm space-y-4">
            <div>
              <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                MongoDB Aggregation: $unwind + $group + $sort
              </span>
              <h3 className="text-lg font-extrabold text-gray-900 mt-0.5">
                Top In-Demand vs. Available Technical Skills
              </h3>
              <p className="text-xs text-gray-500">
                Comparing skills required by active teams against skills possessed by registered developers.
              </p>
            </div>
            <SkillsDemandChart
              inDemand={analyticsData.skillsChart?.inDemand}
              available={analyticsData.skillsChart?.available}
            />
          </div>

          {/* Charts Row: Mode Distribution & Funnel */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Hackathons by Mode */}
            <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm space-y-4">
              <div>
                <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                  Event Modes
                </span>
                <h3 className="text-base font-extrabold text-gray-900 mt-0.5">
                  Hackathons by Mode (Online vs Offline vs Hybrid)
                </h3>
              </div>
              <HackathonsModeChart stats={analyticsData.hackathonStats} />
            </div>

            {/* Recruitment Funnel */}
            <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm space-y-4">
              <div>
                <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                  Recruitment Throughput
                </span>
                <h3 className="text-base font-extrabold text-gray-900 mt-0.5">
                  Application Funnel & Placement Rates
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
        <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm space-y-6">
          <div>
            <h2 className="text-xl font-extrabold text-gray-900">
              Pending Hackathon Submissions Queue
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Review event details, registration links, and legitimacy before publishing.
            </p>
          </div>

          {pendingHackathons.length === 0 ? (
            <div className="py-12 text-center text-gray-400">
              <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
              <p className="font-semibold text-sm">Moderation queue is clear!</p>
              <p className="text-xs text-gray-400 mt-1">
                All submitted hackathons have been reviewed.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingHackathons.map((h) => (
                <div
                  key={h._id}
                  className="p-5 rounded-lg border border-gray-200 bg-gray-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1 max-w-xl">
                    <div className="flex items-center gap-2">
                      <h4 className="font-extrabold text-base text-gray-900">{h.title}</h4>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-100 text-indigo-700">
                        {h.mode}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">
                      Organizer: <strong className="text-gray-800">{h.organizer}</strong> • Submitted by:{' '}
                      <strong className="text-gray-800">{h.submittedBy?.name}</strong> ({h.submittedBy?.email})
                    </p>
                    <p className="text-xs text-gray-600 line-clamp-2 mt-1">{h.description}</p>
                    <div className="pt-1 text-xs text-indigo-600">
                      <a
                        href={h.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline"
                      >
                        Official Website URL ↗
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end md:self-center">
                    <button
                      type="button"
                      onClick={() => handleModerateHackathon(h._id, 'Approved')}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-md shadow-sm transition-colors flex items-center gap-1.5"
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
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-md shadow-sm transition-colors flex items-center gap-1.5"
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
          {/* Abuse Reports Section */}
          <div className="bg-white rounded-lg border border-gray-100 p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              Open Incident Reports ({reportsList.length})
            </h2>

            {reportsList.length === 0 ? (
              <p className="text-xs text-gray-400 italic py-4">No open reports.</p>
            ) : (
              <div className="space-y-3">
                {reportsList.map((r) => (
                  <div
                    key={r._id}
                    className="p-4 rounded-2xl bg-amber-50/40 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <span className="text-[10px] font-bold text-amber-800 uppercase px-2 py-0.5 rounded bg-amber-100">
                        {r.targetType} Report
                      </span>
                      <p className="text-xs font-semibold text-gray-800 mt-1">
                        Reason: "{r.reason}"
                      </p>
                      <span className="text-[10px] text-gray-400">
                        Reported by: {r.reporterId?.name} ({r.reporterId?.email})
                      </span>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      <button
                        type="button"
                        onClick={() => handleResolveReport(r._id, 'Resolved')}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg"
                      >
                        Resolve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleResolveReport(r._id, 'Dismissed')}
                        className="px-3 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs font-bold rounded-lg"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Users Directory */}
          <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="text-lg font-extrabold text-gray-900">
              User Directory ({usersList.length} displayed)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 text-gray-500 uppercase font-bold border-b border-gray-100">
                  <tr>
                    <th className="py-2.5 px-3">Name</th>
                    <th className="py-2.5 px-3">Email</th>
                    <th className="py-2.5 px-3">Role</th>
                    <th className="py-2.5 px-3">College</th>
                    <th className="py-2.5 px-3">Availability</th>
                    <th className="py-2.5 px-3">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-700 font-medium">
                  {usersList.map((u) => (
                    <tr key={u._id} className="hover:bg-gray-50/50">
                      <td className="py-2.5 px-3 font-bold text-gray-900">{u.name}</td>
                      <td className="py-2.5 px-3">{u.email}</td>
                      <td className="py-2.5 px-3">
                        <span className="capitalize">{u.role}</span>
                      </td>
                      <td className="py-2.5 px-3">{u.college || '—'}</td>
                      <td className="py-2.5 px-3">{u.availability}</td>
                      <td className="py-2.5 px-3">{formatDate(u.createdAt)}</td>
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
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-gray-900">Reject Hackathon Submission</h3>
            <textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Provide constructive reason for the submitter..."
              className="w-full rounded-xl border border-gray-200 p-3 text-xs outline-none focus:border-red-500 focus:ring-1 focus:ring-red-100"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectModalOpen(false)}
                className="px-4 py-2 bg-gray-100 text-gray-700 text-xs font-semibold rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleModerateHackathon(selectedHackathonId, 'Rejected', rejectionReason)}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl"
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

