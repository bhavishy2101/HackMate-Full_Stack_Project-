// ============================================================
// LOADING SKELETON COMPONENT - Dark Zinc Design System
// Uses .skeleton class from index.css (dark shimmer)
// ============================================================
import React from 'react';

export const LoadingSkeleton = ({ type = 'card', count = 3 }) => {
  const items = Array.from({ length: count }, (_, i) => i);

  if (type === 'stat') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {items.map((i) => (
          <div key={i} className="p-5 bg-surface-900 rounded-md border border-zinc-800 space-y-3">
            <div className="skeleton h-3 w-24" />
            <div className="skeleton h-8 w-16" />
          </div>
        ))}
      </div>
    );
  }

  if (type === 'list') {
    return (
      <div className="space-y-3">
        {items.map((i) => (
          <div key={i} className="p-4 bg-surface-900 rounded-md border border-zinc-800 flex items-center gap-4">
            <div className="skeleton w-10 h-10 rounded-md flex-shrink-0" />
            <div className="space-y-2 flex-1">
              <div className="skeleton h-3.5 w-1/3" />
              <div className="skeleton h-3 w-1/2" />
            </div>
            <div className="skeleton h-7 w-20 rounded-md" />
          </div>
        ))}
      </div>
    );
  }

  if (type === 'table') {
    return (
      <div className="bg-surface-900 rounded-md border border-zinc-800 p-4 space-y-3">
        <div className="skeleton h-8 w-full" />
        {items.map((i) => (
          <div key={i} className="skeleton h-11 w-full" />
        ))}
      </div>
    );
  }

  if (type === 'detail') {
    return (
      <div className="bg-surface-900 rounded-md border border-zinc-800 p-6 space-y-6">
        <div className="skeleton h-44 w-full rounded-md" />
        <div className="skeleton h-7 w-3/4" />
        <div className="skeleton h-4 w-1/2" />
        <div className="space-y-2">
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-4 w-5/6" />
          <div className="skeleton h-4 w-2/3" />
        </div>
      </div>
    );
  }

  // Default: 'card' grid
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {items.map((i) => (
        <div key={i} className="bg-surface-900 rounded-md border border-zinc-800 p-5 space-y-4">
          <div className="skeleton h-32 w-full rounded-md" />
          <div className="flex gap-2">
            <div className="skeleton h-5 w-16 rounded-md" />
            <div className="skeleton h-5 w-20 rounded-md" />
          </div>
          <div className="skeleton h-5 w-3/4" />
          <div className="skeleton h-3.5 w-1/2" />
          <div className="flex gap-2 pt-2 border-t border-zinc-800">
            <div className="skeleton h-8 w-full rounded-md" />
          </div>
        </div>
      ))}
    </div>
  );
};

export default LoadingSkeleton;
