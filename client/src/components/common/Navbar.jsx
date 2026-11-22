// ============================================================
// NAVBAR COMPONENT
// Features:
// - Sticky responsive navigation bar with backdrop blur
// - Clickable HackMate brand logo returning to "/"
// - Desktop links: Explore Hackathons, Recruitment Board, Find Teammates, Submit Hackathon
// - Live notification bell with unread badge count from NotificationContext
// - Chat shortcut to /messages
// - Role-based "Admin" badge link if user is administrator
// - User avatar with fallback initials and dropdown/direct links
// - Mobile hamburger toggle opening a smooth drawer menu
// - Auto-closes mobile drawer on route change (useLocation)
// ============================================================
import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { getInitials } from '../../utils/helpers';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Auto-close mobile drawer whenever location changes
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const navLinkClass = ({ isActive }) =>
    `px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-150 ${
      isActive
        ? 'text-indigo-600 bg-indigo-50 font-semibold'
        : 'text-gray-700 hover:text-indigo-600 hover:bg-gray-50'
    }`;

  const mobileNavLinkClass = ({ isActive }) =>
    `block px-3 py-2 text-base font-medium rounded-lg transition-colors ${
      isActive
        ? 'text-indigo-600 bg-indigo-50 font-semibold'
        : 'text-gray-700 hover:text-indigo-600 hover:bg-gray-50'
    }`;

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* ── Brand Logo (Clickable to /) ────────────────────── */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white font-bold text-xl shadow-md shadow-indigo-100 group-hover:scale-105 transition-transform">
              H
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                HackMate
              </span>
              <span className="text-[10px] text-gray-500 font-medium tracking-wide uppercase -mt-1">
                Find. Build. Win.
              </span>
            </div>
          </Link>

          {/* ── Desktop Navigation Links ──────────────────────── */}
          <div className="hidden md:flex items-center space-x-1 lg:space-x-2">
            <NavLink to="/hackathons" className={navLinkClass}>
              Explore Hackathons
            </NavLink>
            <NavLink to="/recruitment" className={navLinkClass}>
              Recruitment Board
            </NavLink>
            <NavLink to="/find-teammates" className={navLinkClass}>
              Find Teammates
            </NavLink>
            {user && (
              <NavLink to="/submit-hackathon" className={navLinkClass}>
                Submit Hackathon
              </NavLink>
            )}
          </div>

          {/* ── Desktop Right Actions (Auth / User Controls) ──── */}
          <div className="hidden md:flex items-center space-x-3">
            {user ? (
              <>
                {/* Admin Portal Shortcut Badge */}
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-purple-100 text-purple-800 hover:bg-purple-200 transition-colors"
                  >
                    <Crown className="w-3.5 h-3.5 mr-1" />
                    Admin Portal
                  </Link>
                )}

                {/* Notification Bell with Badge */}
                <Link
                  to="/notifications"
                  className="relative p-2 text-gray-600 hover:text-indigo-600 hover:bg-gray-100 rounded-full transition-colors"
                  title="Notifications"
                >
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                    />
                  </svg>
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[11px] font-bold text-white bg-red-500 rounded-full animate-pulse">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>

                {/* Direct Messages Icon */}
                <Link
                  to="/messages"
                  className="p-2 text-gray-600 hover:text-indigo-600 hover:bg-gray-100 rounded-full transition-colors"
                  title="Messages & Chat"
                >
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                    />
                  </svg>
                </Link>

                {/* User Dropdown / Profile Menu */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-full hover:bg-gray-100 transition-colors focus:ring-2 focus:ring-indigo-500"
                  >
                    {user.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt={user.name}
                        className="w-8 h-8 rounded-full object-cover border border-gray-200"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-semibold text-xs flex items-center justify-center">
                        {getInitials(user.name)}
                      </div>
                    )}
                    <span className="text-sm font-medium text-gray-700 hidden lg:inline max-w-[120px] truncate">
                      {user.name}
                    </span>
                    <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {/* Dropdown Menu Box */}
                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-1.5 z-50 animate-slide-down">
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-sm font-bold text-gray-900 truncate">{user.name}</p>
                        <p className="text-xs text-gray-500 truncate">{user.email}</p>
                        <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-semibold rounded bg-indigo-50 text-indigo-700 capitalize">
                          {user.role}
                        </span>
                      </div>
                      <Link
                        to="/dashboard"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                      >
                        Dashboard
                      </Link>
                      <Link
                        to={`/profile/${user._id}`}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                      >
                        Public Profile
                      </Link>
                      <Link
                        to="/edit-profile"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                      >
                        Edit Profile
                      </Link>
                      <Link
                        to="/create-team"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                      >
                        Create Team
                      </Link>
                      {user.role === 'admin' && (
                        <Link
                          to="/admin"
                          className="block px-4 py-2 text-sm font-semibold text-purple-700 hover:bg-purple-50 transition-colors border-t border-gray-100"
                        >
                          Admin Console
                        </Link>
                      )}
                      <div className="border-t border-gray-100 mt-1">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 font-medium transition-colors"
                        >
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-semibold text-gray-700 hover:text-indigo-600 transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm shadow-indigo-200 transition-all hover:shadow-md"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* ── Mobile Hamburger Toggle Button ────────────────── */}
          <div className="flex md:hidden items-center space-x-2">
            {user && (
              <Link to="/notifications" className="relative p-2 text-gray-600">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 text-[10px] font-bold text-white bg-red-500 rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </Link>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ── Mobile Slide-down Drawer ─────────────────────────── */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 pt-3 pb-6 space-y-2 shadow-lg animate-slide-down">
          <NavLink to="/hackathons" className={mobileNavLinkClass}>
            Explore Hackathons
          </NavLink>
          <NavLink to="/recruitment" className={mobileNavLinkClass}>
            Recruitment Board
          </NavLink>
          <NavLink to="/find-teammates" className={mobileNavLinkClass}>
            Find Teammates
          </NavLink>
          {user ? (
            <>
              <NavLink to="/submit-hackathon" className={mobileNavLinkClass}>
                Submit Hackathon
              </NavLink>
              <NavLink to="/create-team" className={mobileNavLinkClass}>
                Create Team
              </NavLink>
              <NavLink to="/dashboard" className={mobileNavLinkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/messages" className={mobileNavLinkClass}>
                Chat & Messages
              </NavLink>
              <NavLink to="/notifications" className={mobileNavLinkClass}>
                Notifications ({unreadCount})
              </NavLink>
              <NavLink to={`/profile/${user._id}`} className={mobileNavLinkClass}>
                My Profile
              </NavLink>
              <NavLink to="/edit-profile" className={mobileNavLinkClass}>
                Edit Profile
              </NavLink>
              {user.role === 'admin' && (
                <NavLink to="/admin" className={mobileNavLinkClass}>
                  Admin Console
                </NavLink>
              )}
              <div className="pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-left px-3 py-2 text-base font-semibold text-red-600 hover:bg-red-50 rounded-lg"
                >
                  Log Out ({user.name})
                </button>
              </div>
            </>
          ) : (
            <div className="pt-3 border-t border-gray-100 flex flex-col space-y-2">
              <Link
                to="/login"
                className="w-full text-center py-2.5 px-4 rounded-lg font-semibold text-gray-700 bg-gray-50 hover:bg-gray-100"
              >
                Log In
              </Link>
              <Link
                to="/register"
                className="w-full text-center py-2.5 px-4 rounded-lg font-semibold text-white bg-indigo-600 hover:bg-indigo-700"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;

