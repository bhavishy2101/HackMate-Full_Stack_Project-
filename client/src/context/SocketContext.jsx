// ============================================================
// SOCKET CONTEXT - Mock-aware
// ============================================================
// In MOCK MODE (VITE_USE_MOCK=true):
//   • Socket.IO is never connected (no server to connect to).
//   • socket is always null; isUserOnline() always returns false.
//   • This prevents the "WebSocket connection refused" console
//     errors that would appear during local demo testing.
//
// In PRODUCTION MODE (VITE_USE_MOCK=false):
//   • Normal Socket.IO lifecycle: connects on login, disconnects
//     on logout, tracks online presence via user_online events.
// ============================================================
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';

// Read the demo flag once at module load time
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { user }             = useAuth();
  const [socket, setSocket]  = useState(null);        // null in mock mode
  const [onlineUsers, setOnlineUsers] = useState(new Set());

  useEffect(() => {
    // ── Mock mode: skip Socket.IO entirely ──────────────────
    if (USE_MOCK) {
      // No socket needed - all real-time features are simulated
      // through optimistic UI updates in mockApi.js
      return;
    }

    // ── Production mode: manage Socket.IO lifecycle ──────────
    if (!user) {
      // User logged out - disconnect existing socket
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      return;
    }

    // Dynamically import socket.io-client only in production mode
    // to avoid bundling it unnecessarily during demo.
    import('socket.io-client').then(({ io }) => {
      const token = localStorage.getItem('hackmate_auth_token');
      const newSocket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
        withCredentials: true,
        auth: token ? { token } : undefined,
        transports: ['websocket', 'polling'],
      });

      newSocket.on('connect', () => {
        console.log('Socket.IO connected:', newSocket.id);
      });

      // Track online presence
      newSocket.on('user_online',  ({ userId }) =>
        setOnlineUsers((prev) => new Set([...prev, userId]))
      );
      newSocket.on('user_offline', ({ userId }) =>
        setOnlineUsers((prev) => { const next = new Set(prev); next.delete(userId); return next; })
      );

      newSocket.on('disconnect', () => console.log('Socket.IO disconnected'));

      setSocket(newSocket);
    });

    return () => {
      setSocket((prev) => {
        if (prev) prev.disconnect();
        return null;
      });
    };
  }, [user?._id]); // Re-run only when the logged-in user changes

  // Helper used by MessagesPage to show green dot next to online users
  const isUserOnline = (userId) => onlineUsers.has(userId?.toString());

  return (
    <SocketContext.Provider value={{ socket, isUserOnline, onlineUsers }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
