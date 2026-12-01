// ============================================================
// NOTIFICATIONS PAGE COMPONENT - Dark Zinc Design System
// ============================================================
import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Target, Inbox, Shield, Users, Bell, CheckCheck } from 'lucide-react';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useNotifications } from '../context/NotificationContext';
import { formatRelativeTime } from '../utils/helpers';

export const NotificationsPage = () => {
  useDocumentTitle('Notifications | HackMate');

  const { notifications, unreadCount, markAsRead, markAllRead } = useNotifications();

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'INVITATION':
        return <Mail className="w-5 h-5 text-orange-400" />;
      case 'APPLICATION_STATUS':
        return <Target className="w-5 h-5 text-orange-400" />;
      case 'NEW_APPLICATION':
        return <Inbox className="w-5 h-5 text-orange-400" />;
      case 'HACKATHON_MODERATION':
        return <Shield className="w-5 h-5 text-orange-400" />;
      case 'TEAM_UPDATE':
        return <Users className="w-5 h-5 text-amber-400" />;
      default:
        return <Bell className="w-5 h-5 text-zinc-400" />;
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-zinc-100 tracking-tight">
            Notifications
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">
            Real-time updates on team invitations, applications, and event moderation
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllRead}
            className="px-4 py-2 bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 border border-orange-500/30 font-semibold text-xs rounded-md transition-colors flex items-center gap-1.5 self-start sm:self-auto"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Mark All as Read ({unreadCount})
          </button>
        )}
      </div>

      {/* Notification List */}
      {notifications.length === 0 ? (
        <div className="pro-card rounded-xl p-12 text-center text-zinc-500">
          <Bell className="w-10 h-10 text-zinc-600 mx-auto mb-2" />
          <p className="text-sm font-semibold text-zinc-300">No notifications yet.</p>
          <p className="text-xs text-zinc-500 mt-1">
            When you receive team invitations, applications, or chat messages, you'll see them here.
          </p>
        </div>
      ) : (
        <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl divide-y divide-zinc-800/80 overflow-hidden">
          {notifications.map((notif) => (
            <div
              key={notif._id}
              onClick={() => !notif.read && markAsRead(notif._id)}
              className="p-4 sm:p-5 flex items-start justify-between gap-4 transition-colors hover:bg-zinc-900/40 cursor-pointer"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-md bg-zinc-950 border border-zinc-800 flex items-center justify-center flex-shrink-0">
                  {getNotificationIcon(notif.type)}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-zinc-100 leading-snug">
                    {notif.message}
                  </p>
                  <span className="text-[11px] font-mono text-zinc-500 mt-1 block">
                    {formatRelativeTime(notif.createdAt)}
                  </span>
                </div>
              </div>

              {notif.link && (
                <Link
                  to={notif.link}
                  onClick={() => !notif.read && markAsRead(notif._id)}
                  className="px-3.5 py-1.5 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs rounded-md transition-colors flex-shrink-0 self-center"
                >
                  View
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
