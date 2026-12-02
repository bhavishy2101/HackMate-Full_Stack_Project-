// ============================================================
// APP ROOT ROUTING COMPONENT
// Features:
// - React Router v6 setup with declarative route hierarchy
// - Layout wrappers: PublicLayout, ProtectedLayout, AdminLayout
// - Route protection for authenticated & admin-only routes
// - Catch-all 404 route (*)
// ============================================================
import React, { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import ProtectedLayout from './layouts/ProtectedLayout';
import AdminLayout from './layouts/AdminLayout';

// Public Pages (lazy-loaded for faster initial load)
const LandingPage = lazy(() => import('./pages/LandingPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const HackathonExplorer = lazy(() => import('./pages/HackathonExplorer'));
const HackathonDetails = lazy(() => import('./pages/HackathonDetails'));
const RecruitmentBoard = lazy(() => import('./pages/RecruitmentBoard'));
const TeamWorkspace = lazy(() => import('./pages/TeamWorkspace'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

// Authenticated Pages
const Dashboard = lazy(() => import('./pages/Dashboard'));
const FindTeammates = lazy(() => import('./pages/FindTeammates'));
const SubmitHackathon = lazy(() => import('./pages/SubmitHackathon'));
const CreateTeam = lazy(() => import('./pages/CreateTeam'));
const UserProfile = lazy(() => import('./pages/UserProfile'));
const EditProfile = lazy(() => import('./pages/EditProfile'));
const MessagesPage = lazy(() => import('./pages/MessagesPage'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'));

// Admin Page
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-[#312E81] border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

// Automatically scroll to top on every route change
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function App() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<PageLoader />}>
        <Routes>
        {/* ── Public Routes (Accessible by everyone) ───────────── */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/hackathons" element={<HackathonExplorer />} />
          <Route path="/hackathons/:id" element={<HackathonDetails />} />
          <Route path="/recruitment" element={<RecruitmentBoard />} />
          <Route path="/find-teammates" element={<FindTeammates />} />
          <Route path="/profile/:id" element={<UserProfile />} />
          <Route path="/teams/:id" element={<TeamWorkspace />} />
        </Route>

        {/* ── Protected Participant Routes (Requires Login) ────── */}
        <Route element={<ProtectedLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/submit-hackathon" element={<SubmitHackathon />} />
          <Route path="/create-team" element={<CreateTeam />} />
          <Route path="/edit-profile" element={<EditProfile />} />
          <Route path="/messages" element={<MessagesPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
        </Route>

        {/* ── Admin-Only Routes (Requires role: 'admin') ───────── */}
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>

        {/* ── 404 Catch-All Route ──────────────────────────────── */}
        <Route element={<PublicLayout />}>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
      </Suspense>
    </>
  );
}

export default App;
