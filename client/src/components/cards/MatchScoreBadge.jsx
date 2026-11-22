// ============================================================
// MATCH SCORE BADGE COMPONENT
// Renders smart matching compatibility score (0-100%)
// with color-coded ring and optional breakdown & explanation tags.
// Colors:
//   >= 80%: Emerald / Green (Strong Match)
//   >= 60%: Indigo / Blue   (Good Match)
//   >= 40%: Amber / Yellow  (Moderate Match)
//   < 40%:  Gray            (Low Match)
// ============================================================
import React, { useState } from 'react';

export const MatchScoreBadge = ({
  score = 0,
  breakdown,
  explanation = [],
  showDetails = false,
}) => {
  const [expanded, setExpanded] = useState(showDetails);
  const explanationList = Array.isArray(explanation)
    ? explanation
    : (explanation ? [String(explanation)] : []);

  const getTheme = (s) => {
    if (s >= 80) {
      return {
        bg: 'bg-emerald-50',
        text: 'text-emerald-700',
        border: 'border-emerald-200',
        badge: 'bg-emerald-600 text-white',
        ring: 'text-emerald-500',
        label: 'Strong Match',
      };
    }
    if (s >= 60) {
      return {
        bg: 'bg-indigo-50',
        text: 'text-indigo-700',
        border: 'border-indigo-200',
        badge: 'bg-indigo-600 text-white',
        ring: 'text-indigo-500',
        label: 'Good Match',
      };
    }
    if (s >= 40) {
      return {
        bg: 'bg-amber-50',
        text: 'text-amber-700',
        border: 'border-amber-200',
        badge: 'bg-amber-600 text-white',
        ring: 'text-amber-500',
        label: 'Moderate Match',
      };
    }
    return {
      bg: 'bg-gray-50',
      text: 'text-gray-700',
      border: 'border-gray-200',
      badge: 'bg-gray-600 text-white',
      ring: 'text-gray-400',
      label: 'Low Match',
    };
  };

  const theme = getTheme(score);

  return (
    <div className={`rounded-xl border ${theme.border} ${theme.bg} p-2.5 transition-all`}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {/* Circular badge */}
          <div className="flex items-center justify-center w-10 h-10 rounded-full font-black text-sm bg-white shadow-sm border border-gray-100">
            <span className={theme.text}>{score}%</span>
          </div>
          <div>
            <span className="text-xs font-bold block text-gray-900 leading-tight">
              Compatibility Score
            </span>
            <span className={`text-[11px] font-semibold ${theme.text}`}>
              {theme.label}
            </span>
          </div>
        </div>

        {(breakdown || explanationList.length > 0) && (
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="text-xs text-gray-500 hover:text-gray-900 p-1 rounded font-medium underline underline-offset-2"
          >
            {expanded ? 'Hide Breakdown' : 'View Factors'}
          </button>
        )}
      </div>

      {/* Expanded Breakdown */}
      {expanded && (
        <div className="mt-3 pt-2.5 border-t border-gray-200/60 space-y-2 text-xs">
          {/* Explanation Tags */}
          {explanationList.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-2">
              {explanationList.map((item, idx) => (
                <span
                  key={idx}
                  className="inline-block px-2 py-0.5 rounded-md bg-white border border-gray-200 text-gray-700 text-[10px] font-medium"
                >
                  {item}
                </span>
              ))}
            </div>
          )}

          {/* Factor percentage bars */}
          {breakdown && (
            <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] text-gray-600">
              <div>
                <span className="font-medium">Skills Complement:</span> {breakdown.skillScore}%
              </div>
              <div>
                <span className="font-medium">Hackathon Match:</span> {breakdown.hackathonScore}%
              </div>
              <div>
                <span className="font-medium">Role Fit:</span> {breakdown.roleScore}%
              </div>
              <div>
                <span className="font-medium">Location/Mode:</span> {breakdown.locationScore}%
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MatchScoreBadge;

