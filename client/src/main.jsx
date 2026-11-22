// ============================================================
// REACT ENTRY POINT
// Wraps the app in all context providers.
// Order matters: AuthProvider first, then SocketProvider (uses auth),
// then NotificationProvider (uses socket).
// ============================================================
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider }         from './context/AuthContext';
import { SocketProvider }       from './context/SocketContext';
import { NotificationProvider } from './context/NotificationContext';
import { ToastProvider }        from './context/ToastContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      {/* Auth must be outermost (other contexts depend on it) */}
      <AuthProvider>
        <SocketProvider>
          <NotificationProvider>
            {/* ToastProvider wraps App to show toasts from anywhere */}
            <ToastProvider>
              <App />
            </ToastProvider>
          </NotificationProvider>
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
