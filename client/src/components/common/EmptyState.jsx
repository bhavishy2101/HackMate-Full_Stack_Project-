// ============================================================
// EMPTY STATE COMPONENT
// Shown when lists, filters, or search queries return 0 records.
// Displays friendly visual icon, title, description, and an action CTA.
// Clean edges, subtle border radius, Lucide icons, zero emojis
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
    <div className="bg-white rounded-lg border border-slate-200 p-8 sm:p-12 text-center max-w-lg mx-auto my-6 shadow-sm">
      <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center mx-auto mb-4 border border-indigo-100">
        {icon || <Search className="w-6 h-6 text-indigo-600" />}
      </div>
      <h3 className="text-base font-bold text-slate-900 mb-1.5">{title}</h3>
      <p className="text-xs text-slate-500 mb-6 leading-relaxed">{description}</p>

      {actionLabel && (
        <div>
          {actionLink ? (
            <Link
              to={actionLink}
              className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white font-semibold text-xs rounded-md hover:bg-indigo-700 shadow-sm transition-colors"
            >
              {actionLabel}
            </Link>
          ) : (
            <button
              type="button"
              onClick={onAction}
              className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white font-semibold text-xs rounded-md hover:bg-indigo-700 shadow-sm transition-colors"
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
