// ============================================================
// TOAST CONTEXT
// Wraps react-hot-toast and provides a consistent toast API.
// Usage: const { showSuccess, showError } = useToast()
// ============================================================
import React, { createContext, useContext } from 'react';
import toast, { Toaster } from 'react-hot-toast';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const showSuccess = (message) => toast.success(message, { duration: 4000 });
  const showError   = (message) => toast.error(message,   { duration: 5000 });
  const showInfo    = (message) => toast(message,          { duration: 3000, icon: 'ℹ️' });

  return (
    <ToastContext.Provider value={{ showSuccess, showError, showInfo }}>
      {children}
      <Toaster
        position="top-right"
        toastOptions={{
          className: 'text-sm font-medium',
          success: { style: { background: '#F97316', color: '#fff' } },
          error:   { style: { background: '#ef4444', color: '#fff' } },
        }}
      />
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
