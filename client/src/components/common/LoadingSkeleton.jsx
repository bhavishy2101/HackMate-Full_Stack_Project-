// ============================================================
// LOADING SKELETON COMPONENT
// Renders responsive shimmer placeholders while API data loads.
// Supports: 'card', 'list', 'detail', 'table', and 'stat'.
// Uses the .skeleton CSS class defined in index.css.
// ============================================================
import React from 'react';

export const LoadingSkeleton = ({ type = 'card', count = 3 }) => {
  const items = Array.from({ length: count }, (_, i) => i);

  if (type === 'stat') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {items.map((i) => (
          <div key={i} className="p-5 bg-white rounded-xl border border-gray-100 shadow-sm space-y-3">
            <div className="skeleton h-4 w-24"></div>
            <div className="skeleton h-8 w-16"></div>
          </div>
        ))}
      </div>
    );
  }

  if (type === 'list') {
    return (
      <div className="space-y-3">
        {items.map((i) => (
          <div key={i} className="p-4 bg-white rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="skeleton w-12 h-12 rounded-full flex-shrink-0"></div>
            <div className="space-y-2 flex-1">
              <div className="skeleton h-4 w-1/3"></div>
              <div className="skeleton h-3 w-1/2"></div>
            </div>
            <div className="skeleton h-8 w-20 rounded-lg"></div>
          </div>
        ))}
      </div>
    );
  }

  if (type === 'table') {
    return (
      <div className="bg-white rounded-xl border border-gray-100 p-4 space-y-3">
        <div className="skeleton h-8 w-full"></div>
        {items.map((i) => (
          <div key={i} className="skeleton h-12 w-full"></div>
        ))}
      </div>
    );
  }

  if (type === 'detail') {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-6">
        <div className="skeleton h-48 w-full rounded-xl"></div>
        <div className="skeleton h-8 w-3/4"></div>
        <div className="skeleton h-4 w-1/2"></div>
        <div className="space-y-2">
          <div className="skeleton h-4 w-full"></div>
          <div className="skeleton h-4 w-5/6"></div>
          <div className="skeleton h-4 w-2/3"></div>
        </div>
      </div>
    );
  }

  // Default: 'card' grid
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {items.map((i) => (
        <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-4">
          <div className="skeleton h-36 w-full rounded-xl"></div>
          <div className="flex gap-2">
            <div className="skeleton h-5 w-16 rounded-full"></div>
            <div className="skeleton h-5 w-20 rounded-full"></div>
          </div>
          <div className="skeleton h-6 w-3/4"></div>
          <div className="skeleton h-4 w-1/2"></div>
          <div className="flex gap-2 pt-2 border-t border-gray-50">
            <div className="skeleton h-8 w-full rounded-lg"></div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default LoadingSkeleton;

