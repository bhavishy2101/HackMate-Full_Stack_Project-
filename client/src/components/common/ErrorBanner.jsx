// ============================================================
// ERROR BANNER COMPONENT - Dark Zinc Design System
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
      className={`bg-zinc-100 border border-zinc-300 text-zinc-900 rounded-md p-4 my-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${className}`}
    >
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-md bg-zinc-100 flex items-center justify-center text-zinc-900 flex-shrink-0">
          <AlertCircle className="w-4 h-4" />
        </div>
        <div>
          <h4 className="font-bold text-sm text-zinc-900">Request Failed</h4>
          <p className="text-xs text-zinc-900/80 mt-0.5">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="px-3.5 py-1.5 bg-zinc-100 hover:bg-zinc-100 text-zinc-900 text-xs font-semibold rounded-md border border-zinc-300 transition-colors flex items-center gap-1.5 self-end sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Retry
        </button>
      )}
    </div>
  );
};

export default ErrorBanner;
