// ============================================================
// APP ROOT ROUTING COMPONENT
// Features:
// - React Router v6 setup with declarative route hierarchy
// - Layout wrappers: PublicLayout, ProtectedLayout, AdminLayout
// - Route protection for authenticated & admin-only routes
// - Catch-all 404 route (*)
// ============================================================
import React, { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import ProtectedLayout from './layouts/ProtectedLayout';
import AdminLayout from './layouts/AdminLayout';

// Public Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HackathonExplorer from './pages/HackathonExplorer';
import HackathonDetails from './pages/HackathonDetails';
import RecruitmentBoard from './pages/RecruitmentBoard';
import TeamWorkspace from './pages/TeamWorkspace';
import NotFoundPage from './pages/NotFoundPage';

// Authenticated Pages
import Dashboard from './pages/Dashboard';
import FindTeammates from './pages/FindTeammates';
import SubmitHackathon from './pages/SubmitHackathon';
import CreateTeam from './pages/CreateTeam';
import UserProfile from './pages/UserProfile';
import EditProfile from './pages/EditProfile';
import MessagesPage from './pages/MessagesPage';
import NotificationsPage from './pages/NotificationsPage';

// Admin Page
import AdminDashboard from './pages/AdminDashboard';
import ErrorBoundary from './components/common/ErrorBoundary';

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
    </>
  );
}

export default App;
