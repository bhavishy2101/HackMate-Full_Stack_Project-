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
import Logo from './Logo';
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
        ? 'border-white text-white font-semibold'
        : 'border-transparent text-white/75 hover:text-white'
    }`;

  const mobileNavLinkClass = ({ isActive }) =>
    `block px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'text-[#312E81] bg-white font-semibold'
        : 'text-white/90 hover:text-white hover:bg-white/10'
    }`;

  return (
    <nav className="relative sticky top-0 z-40 bg-[#312E81] border-b border-white/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* ── Brand ─────────────────────────────────────────── */}
          <Link to="/" className="flex items-center gap-2.5 group" data-cursor="HOME">
            <Logo className="w-8 h-8 group-hover:scale-105 transition-transform duration-200" />
            <span className="font-display font-bold text-base tracking-tight text-white">HackMate</span>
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
              <>
                <NavLink to="/dashboard" className={navLinkClass} data-cursor="DASHBOARD">
                  Dashboard
                </NavLink>
                <NavLink to="/submit-hackathon" className={navLinkClass} data-cursor="NEW">
                  Submit Event
                </NavLink>
              </>
            )}
            {user?.role === 'admin' && (
              <NavLink to="/admin" className={navLinkClass} data-cursor="ADMIN">
                <Shield className="w-3 h-3" />
                Admin
              </NavLink>
            )}
          </nav>

          {/* ── Right Actions ──────────────────────────────────── */}
          <div className="hidden md:flex items-center gap-2.5">
            {user ? (
              <>
                {/* Notifications */}
                <Link
                  to="/notifications"
                  className="relative p-2 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-colors"
                  title="Notifications"
                  data-cursor="ALERTS"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-white" />
                  )}
                </Link>

                {/* Messages with unread indicator */}
                <Link
                  to="/messages"
                  className="relative p-2 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-colors"
                  title="Messages"
                >
                  <MessageSquare className="w-4 h-4" />
                  {unreadMessageCount > 0 && (
                    <>
                      <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                      <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-white" />
                    </>
                  )}
                </Link>

                {/* User Dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2 pl-2 pr-3 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 transition-colors"
                    data-cursor="PROFILE"
                  >
                    {user.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt={user.name}
                        className="w-6 h-6 rounded-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-white text-[#312E81] font-bold text-[10px] flex items-center justify-center">
                        {getInitials(user.name)}
                      </div>
                    )}
                    <span className="hidden lg:inline text-xs font-medium text-white max-w-[100px] truncate">
                      {user.name}
                    </span>
                    <ChevronDown className={`w-3.5 h-3.5 text-white/80 transition-transform duration-150 ${userDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-slate-200 py-1.5 z-50 animate-slide-down">
                      <div className="px-4 py-2.5 border-b border-slate-100">
                        <p className="text-sm font-semibold text-slate-950 truncate">{user.name}</p>
                        <p className="text-xs text-slate-500 truncate">{user.email}</p>
                        <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-mono rounded-full bg-indigo-50 text-[#312E81] capitalize font-semibold">
                          {user.role}
                        </span>
                      </div>
                      <Link to="/dashboard" className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-indigo-50 hover:text-[#312E81] transition-colors">
                        <User className="w-3.5 h-3.5" /> Dashboard
                      </Link>
                      <Link to={`/profile/${user._id}`} className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-indigo-50 hover:text-[#312E81] transition-colors">
                        <User className="w-3.5 h-3.5" /> Public Profile
                      </Link>
                      <Link to="/edit-profile" className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-indigo-50 hover:text-[#312E81] transition-colors">
                        <Settings className="w-3.5 h-3.5" /> Edit Profile
                      </Link>
                      <Link to="/create-team" className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-indigo-50 hover:text-[#312E81] transition-colors">
                        <Shield className="w-3.5 h-3.5" /> Create Team
                      </Link>
                      {user.role === 'admin' && (
                        <Link to="/admin" className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#312E81] hover:bg-indigo-50 transition-colors border-t border-slate-100 mt-1">
                          <Shield className="w-3.5 h-3.5" /> Admin Console
                        </Link>
                      )}
                      <div className="border-t border-slate-100 mt-1">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2 px-4 py-2 text-sm text-slate-800 hover:bg-slate-100 font-medium transition-colors"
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
                <Link to="/login" className="px-3.5 py-1.5 text-xs font-medium text-white/90 hover:text-white transition-colors">
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-1.5 text-xs font-semibold text-[#312E81] bg-white hover:bg-indigo-50 rounded-full transition-all shadow-sm"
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
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-zinc-950" />
                )}
              </Link>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-md text-white hover:bg-white/10 border border-white/25 transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* ── Mobile Drawer ─────────────────────────────────────── */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/15 bg-[#312E81] px-4 pt-3 pb-6 space-y-1 shadow-xl animate-slide-down">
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
              <div className="pt-3 border-t border-zinc-200">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-left px-3 py-2 text-sm font-semibold text-zinc-900 hover:bg-zinc-100 rounded-md"
                >
                  Sign Out
                </button>
              </div>
            </>
          ) : (
            <div className="pt-3 border-t border-zinc-200 flex flex-col gap-2">
              <Link to="/login"    className="w-full text-center py-2.5 px-4 rounded-md text-sm font-semibold text-zinc-700 bg-zinc-100 hover:bg-zinc-200">Log In</Link>
              <Link to="/register" className="w-full text-center py-2.5 px-4 rounded-md text-sm font-semibold text-zinc-950 bg-zinc-100 hover:bg-white">Get Started</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
