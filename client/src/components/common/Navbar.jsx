// ============================================================
// NAVBAR - Dark-zinc Linear/Vercel aesthetic
// h-14 sticky header, monospace HM logo, orange underline tabs,
// orange pulse on Messages, role-based admin badge
// ============================================================
import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { Bell, MessageSquare, ChevronDown, LogOut, User, Settings, Shield, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { getInitials } from '../../utils/helpers';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { unreadCount, unreadMessageCount } = useNotifications();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!userDropdownOpen) return;
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setUserDropdownOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setUserDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [userDropdownOpen]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const navLinkClass = ({ isActive }) =>
    `h-full px-3.5 text-xs font-medium border-b-2 flex items-center gap-1.5 transition-colors duration-150 ${
      isActive
        ? 'border-orange-500 text-zinc-100'
        : 'border-transparent text-zinc-400 hover:text-zinc-200'
    }`;

  const mobileNavLinkClass = ({ isActive }) =>
    `block px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      isActive
        ? 'text-orange-400 bg-zinc-900'
        : 'text-zinc-300 hover:text-zinc-100 hover:bg-zinc-900'
    }`;

  return (
    <nav className="relative sticky top-0 z-40 bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">

          {/* ── Brand ─────────────────────────────────────────── */}
          <Link to="/" className="flex items-center gap-3 group" data-cursor="HOME">
            <div className="w-8 h-8 rounded-lg bg-zinc-100 text-zinc-950 flex items-center justify-center font-mono font-bold text-sm tracking-tighter group-hover:bg-orange-500 group-hover:text-white transition-all duration-200 group-hover:scale-105">
              HM
            </div>
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-base tracking-tight text-zinc-100">HackMate</span>
              <span className="hidden sm:inline-block text-[11px] font-mono text-zinc-500 border border-zinc-800 bg-zinc-900 px-1.5 py-0.5 rounded">v1.0</span>
            </div>
          </Link>

          {/* ── Desktop Nav Tabs ───────────────────────────────── */}
          <nav className="hidden md:flex items-center h-full gap-0.5" aria-label="Main navigation">
            <NavLink to="/hackathons" className={navLinkClass} data-cursor="EXPLORE">
              Hackathons
            </NavLink>
            <NavLink to="/find-teammates" className={navLinkClass} data-cursor="MATCH">
              Find Teammates
            </NavLink>
            <NavLink to="/recruitment" className={navLinkClass} data-cursor="SQUADS">
              Recruitment Board
            </NavLink>
            {user && (
              <NavLink to="/submit-hackathon" className={navLinkClass} data-cursor="NEW">
                Submit Event
              </NavLink>
            )}
            {user?.role === 'admin' && (
              <NavLink to="/admin" className={navLinkClass} data-cursor="ADMIN">
                <Shield className="w-3 h-3" />
                Admin
              </NavLink>
            )}
          </nav>

          {/* ── Right Actions ──────────────────────────────────── */}
          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <>
                {/* Notifications */}
                <Link
                  to="/notifications"
                  className="relative p-2 rounded-md bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 border border-zinc-800 transition-colors"
                  title="Notifications"
                  data-cursor="ALERTS"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-orange-500" />
                  )}
                </Link>

                {/* Messages with unread indicator */}
                <Link
                  to="/messages"
                  className="relative p-2 rounded-md bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 border border-zinc-800 transition-colors"
                  title="Messages"
                >
                  <MessageSquare className="w-4 h-4" />
                  {unreadMessageCount > 0 && (
                    <>
                      <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-orange-500 animate-ping" />
                      <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-orange-500" />
                    </>
                  )}
                </Link>

                {/* User Dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2 pl-2 pr-2.5 py-1 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 transition-colors"
                    data-cursor="PROFILE"
                  >
                    {user.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt={user.name}
                        className="w-5 h-5 rounded object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-5 h-5 rounded bg-orange-500 text-white font-bold text-[10px] flex items-center justify-center">
                        {getInitials(user.name)}
                      </div>
                    )}
                    <span className="hidden lg:inline text-xs font-medium text-zinc-200 max-w-[100px] truncate">
                      {user.name}
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-orange-500" title="Available" />
                    <ChevronDown className={`w-3 h-3 text-zinc-500 transition-transform duration-150 ${userDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-zinc-900 rounded-lg shadow-2xl border border-zinc-800 py-1.5 z-50 animate-slide-down">
                      <div className="px-4 py-2.5 border-b border-zinc-800">
                        <p className="text-sm font-semibold text-zinc-100 truncate">{user.name}</p>
                        <p className="text-xs text-zinc-500 truncate">{user.email}</p>
                        <span className="inline-block mt-1 px-1.5 py-0.5 text-[10px] font-mono rounded bg-zinc-800 text-zinc-400 capitalize">
                          {user.role}
                        </span>
                      </div>
                      <Link to="/dashboard" className="flex items-center gap-2 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100 transition-colors">
                        <User className="w-3.5 h-3.5 text-zinc-500" /> Dashboard
                      </Link>
                      <Link to={`/profile/${user._id}`} className="flex items-center gap-2 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100 transition-colors">
                        <User className="w-3.5 h-3.5 text-zinc-500" /> Public Profile
                      </Link>
                      <Link to="/edit-profile" className="flex items-center gap-2 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100 transition-colors">
                        <Settings className="w-3.5 h-3.5 text-zinc-500" /> Edit Profile
                      </Link>
                      <Link to="/create-team" className="flex items-center gap-2 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100 transition-colors">
                        <Shield className="w-3.5 h-3.5 text-zinc-500" /> Create Team
                      </Link>
                      {user.role === 'admin' && (
                        <Link to="/admin" className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-orange-400 hover:bg-zinc-800 transition-colors border-t border-zinc-800 mt-1">
                          <Shield className="w-3.5 h-3.5" /> Admin Console
                        </Link>
                      )}
                      <div className="border-t border-zinc-800 mt-1">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2 px-4 py-2 text-sm text-rose-400 hover:bg-zinc-800 font-medium transition-colors"
                        >
                          <LogOut className="w-3.5 h-3.5" /> Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="px-3 py-1.5 text-xs font-semibold text-zinc-400 hover:text-zinc-100 transition-colors">
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-1.5 text-xs font-semibold text-zinc-950 bg-zinc-100 hover:bg-white rounded-md transition-all shadow-sm"
                  data-cursor="START"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* ── Mobile Toggle ──────────────────────────────────── */}
          <div className="flex md:hidden items-center gap-2">
            {user && (
              <Link to="/notifications" className="relative p-2 text-zinc-400">
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-orange-500" />
                )}
              </Link>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 border border-zinc-800 transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* ── Mobile Drawer ─────────────────────────────────────── */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-zinc-800 bg-surface-900 px-4 pt-3 pb-6 space-y-1 shadow-xl animate-slide-down">
          <NavLink to="/hackathons"       className={mobileNavLinkClass}>Hackathons</NavLink>
          <NavLink to="/find-teammates"   className={mobileNavLinkClass}>Find Teammates</NavLink>
          <NavLink to="/recruitment"      className={mobileNavLinkClass}>Recruitment Board</NavLink>
          {user ? (
            <>
              <NavLink to="/submit-hackathon" className={mobileNavLinkClass}>Submit Event</NavLink>
              <NavLink to="/create-team"      className={mobileNavLinkClass}>Create Team</NavLink>
              <NavLink to="/dashboard"        className={mobileNavLinkClass}>Dashboard</NavLink>
              <NavLink to="/messages"         className={mobileNavLinkClass}>Messages</NavLink>
              <NavLink to="/notifications"    className={mobileNavLinkClass}>Notifications{unreadCount > 0 ? ` (${unreadCount})` : ''}</NavLink>
              <NavLink to={`/profile/${user._id}`} className={mobileNavLinkClass}>My Profile</NavLink>
              <NavLink to="/edit-profile"     className={mobileNavLinkClass}>Edit Profile</NavLink>
              {user.role === 'admin' && (
                <NavLink to="/admin" className={mobileNavLinkClass}>Admin Console</NavLink>
              )}
              <div className="pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-left px-3 py-2 text-sm font-semibold text-rose-400 hover:bg-zinc-900 rounded-md"
                >
                  Sign Out
                </button>
              </div>
            </>
          ) : (
            <div className="pt-3 border-t border-zinc-800 flex flex-col gap-2">
              <Link to="/login"    className="w-full text-center py-2.5 px-4 rounded-md text-sm font-semibold text-zinc-300 bg-zinc-800 hover:bg-zinc-700">Log In</Link>
              <Link to="/register" className="w-full text-center py-2.5 px-4 rounded-md text-sm font-semibold text-zinc-950 bg-zinc-100 hover:bg-white">Get Started</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
