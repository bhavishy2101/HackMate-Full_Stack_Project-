// ============================================================
// NOTIFICATION CONTEXT - Mock and Real-time aware
// Manages notification state.
// Refetches when user changes, and listens to 'new_notification'
// socket events when a real Socket.IO connection is active.
// ============================================================
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useSocket } from './SocketContext';
import { useAuth } from './AuthContext';
import { notificationsAPI, chatAPI } from '../services/api';

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const { socket }                   = useSocket();
  const { user }                     = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount,   setUnreadCount]   = useState(0);
  const [unreadMessageCount, setUnreadMessageCount] = useState(0);

  const fetchNotifications = useCallback(async () => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      setUnreadMessageCount(0);
      return;
    }
    try {
      const [notifRes, convRes] = await Promise.all([
        notificationsAPI.getAll(),
        chatAPI.getConversations(),
      ]);
      setNotifications(notifRes.data.data.notifications || []);
      setUnreadCount(notifRes.data.data.unreadCount || 0);
      const convs = convRes?.data?.data?.conversations || [];
      setUnreadMessageCount(convs.reduce((sum, c) => sum + (c.unreadCount || 0), 0));
    } catch {
      // Silently fail if not authenticated
    }
  }, [user?._id]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // ── Listen for real-time notifications from Socket.IO (when online) ─────
  useEffect(() => {
    if (!socket) return;

    const handleNewNotification = (notification) => {
      setNotifications((prev) => [notification, ...prev]);
      setUnreadCount((prev)   => prev + 1);
    };

    const handleReceiveMessage = (message) => {
      const senderId = message?.senderId?._id || message?.senderId;
      if (senderId !== user?._id && window.location.pathname !== '/messages') {
        setUnreadMessageCount((prev) => prev + 1);
      }
    };

    socket.on('new_notification', handleNewNotification);
    socket.on('receive_message', handleReceiveMessage);

    // Join all user conversation rooms globally so unread message dot updates on any page
    const joinAllConversations = async () => {
      try {
        const res = await chatAPI.getConversations();
        const convs = res?.data?.data?.conversations || [];
        convs.forEach((c) => {
          if (c?._id) socket.emit('join_conversation', c._id);
        });
      } catch {
        // Ignore if not authenticated
      }
    };
    joinAllConversations();
    socket.on('connect', joinAllConversations);

    return () => {
      socket.off('new_notification', handleNewNotification);
      socket.off('receive_message', handleReceiveMessage);
      socket.off('connect', joinAllConversations);
    };
  }, [socket, user?._id]);

  const markAsRead = async (id) => {
    setNotifications((prev) => {
      const target = prev.find((n) => n._id === id);
      if (!target || target.read) return prev;
      setUnreadCount((c) => Math.max(0, c - 1));
      return prev.map((n) => (n._id === id ? { ...n, read: true } : n));
    });
    try {
      await notificationsAPI.markRead?.(id);
    } catch {
      // Local state already updated
    }
  };

  const markAllRead = async () => {
    try {
      await notificationsAPI.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch {
      // Graceful fallback
    }
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        unreadMessageCount,
        setUnreadMessageCount,
        fetchNotifications,
        markAsRead,
        markAllRead,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
