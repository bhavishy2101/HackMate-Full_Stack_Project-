// ============================================================
// NOTIFICATIONS PAGE COMPONENT
// Features:
// - Live real-time notification feed with Socket.IO push
// - "Mark All as Read" batch action
// - Unread highlighting with visual indicator dots
// - Deep links leading directly to relevant teams, hackathons, or applications
// - Formatted timestamps using formatRelativeTime helper
// ============================================================
import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Target, Inbox, Crown, Shield, Bell, CheckCheck } from 'lucide-react';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useNotifications } from '../context/NotificationContext';
import { formatRelativeTime } from '../utils/helpers';

export const NotificationsPage = () => {
  useDocumentTitle('Notifications');

  const { notifications, unreadCount, markAllRead } = useNotifications();

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'INVITATION':
        return <Mail className="w-5 h-5 text-indigo-600" />;
      case 'APPLICATION_STATUS':
        return <Target className="w-5 h-5 text-emerald-600" />;
      case 'NEW_APPLICATION':
        return <Inbox className="w-5 h-5 text-blue-600" />;
      case 'HACKATHON_MODERATION':
        return <Crown className="w-5 h-5 text-purple-600" />;
      case 'TEAM_UPDATE':
        return <Shield className="w-5 h-5 text-amber-600" />;
      default:
        return <Bell className="w-5 h-5 text-gray-600" />;
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-gray-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            Notifications
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            Real-time updates on team invitations, applications, and event moderation
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllRead}
            className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-md transition-colors flex items-center gap-1.5"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Mark All as Read ({unreadCount})
          </button>
        )}
      </div>

      {/* Notification List */}
      {notifications.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-100 p-12 text-center text-gray-400">
          <Bell className="w-10 h-10 text-gray-300 mx-auto mb-2" />
          <p className="text-sm font-semibold text-gray-700">No notifications yet.</p>
          <p className="text-xs text-gray-400 mt-1">
            When you receive team invitations, applications, or chat messages, you'll see them here.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-100 shadow-sm divide-y divide-gray-100 overflow-hidden">
          {notifications.map((notif) => (
            <div
              key={notif._id}
              className={`p-4 sm:p-5 flex items-start justify-between gap-4 transition-colors ${
                !notif.read ? 'bg-indigo-50/30' : 'hover:bg-gray-50/50'
              }`}
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-md bg-gray-100 flex items-center justify-center flex-shrink-0">
                  {getNotificationIcon(notif.type)}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900 leading-snug">
                    {notif.message}
                  </p>
                  <span className="text-[11px] text-gray-400 mt-1 block">
                    {formatRelativeTime(notif.createdAt)}
                  </span>
                </div>
              </div>

              {notif.link && (
                <Link
                  to={notif.link}
                  className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-md shadow-sm transition-colors flex-shrink-0 self-center"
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

