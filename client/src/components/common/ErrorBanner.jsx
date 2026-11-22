// ============================================================
// ERROR BANNER COMPONENT
// Displays a styled alert message with a working "Retry" button
// when an API request fails.
// ============================================================
import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

export const ErrorBanner = ({
  message = 'An unexpected error occurred while loading data.',
  onRetry,
  className = '',
}) => {
  return (
    <div
      className={`bg-red-50 border border-red-200 text-red-800 rounded-lg p-5 my-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm ${className}`}
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-md bg-red-100 flex items-center justify-center text-red-600 flex-shrink-0">
          <AlertCircle className="w-5 h-5" />
        </div>
        <div>
          <h4 className="font-bold text-sm text-red-900">Request Failed</h4>
          <p className="text-xs text-red-700 mt-0.5">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-md shadow-sm transition-colors flex items-center gap-1.5 self-end sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Retry
        </button>
      )}
    </div>
  );
};

export default ErrorBanner;

