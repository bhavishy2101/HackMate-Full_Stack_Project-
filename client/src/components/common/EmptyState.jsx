// ============================================================
// EMPTY STATE COMPONENT - Dark Zinc Design System
// ============================================================
import React from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';

export const EmptyState = ({
  icon,
  title = 'No records found',
  description = 'Try adjusting your search filters or create a new entry to get started.',
  actionLabel,
  actionLink,
  onAction,
}) => {
  return (
    <div className="bg-zinc-900/50 rounded-md border border-zinc-800 p-8 sm:p-12 text-center max-w-lg mx-auto my-6">
      <div className="w-12 h-12 bg-zinc-800 text-zinc-400 rounded-md flex items-center justify-center mx-auto mb-4 border border-zinc-700">
        {icon || <Search className="w-5 h-5" />}
      </div>
      <h3 className="text-sm font-bold text-zinc-100 mb-1.5">{title}</h3>
      <p className="text-xs text-zinc-500 mb-6 leading-relaxed">{description}</p>

      {actionLabel && (
        <div>
          {actionLink ? (
            <Link
              to={actionLink}
              className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs rounded-md shadow-sm transition-colors"
            >
              {actionLabel}
            </Link>
          ) : (
            <button
              type="button"
              onClick={onAction}
              className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs rounded-md shadow-sm transition-colors"
            >
              {actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default EmptyState;
