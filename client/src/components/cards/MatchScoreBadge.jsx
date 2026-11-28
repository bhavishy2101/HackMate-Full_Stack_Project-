// ============================================================
// MATCH SCORE BADGE — Dark-zinc redesign
// Monospace percentage, orange accent for high scores,
// collapsible breakdown with factor sub-scores
// ============================================================
import React, { useState } from 'react';

export const MatchScoreBadge = ({ score = 0, breakdown, explanation = [], showDetails = false }) => {
  const [expanded, setExpanded] = useState(showDetails);
  const explanationList = Array.isArray(explanation)
    ? explanation
    : (explanation ? [String(explanation)] : []);

  const getTheme = (s) => {
    if (s >= 80) return { color: 'text-orange-400', border: 'border-orange-800/60', bg: 'bg-orange-500/10', label: 'Strong Match' };
    if (s >= 60) return { color: 'text-emerald-400', border: 'border-emerald-800/60', bg: 'bg-emerald-500/10', label: 'Good Match' };
    if (s >= 40) return { color: 'text-amber-400',   border: 'border-amber-800/60',   bg: 'bg-amber-500/10',  label: 'Moderate Match' };
    return         { color: 'text-zinc-400',          border: 'border-zinc-700',       bg: 'bg-zinc-800/50',   label: 'Low Match' };
  };

  const theme = getTheme(score);

  return (
    <div className={`rounded-lg border ${theme.border} ${theme.bg} p-2.5`}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className={`font-mono text-lg font-bold ${theme.color}`}>{score}%</span>
          <div>
            <span className="text-[10px] font-mono text-zinc-500 block">MATCH SCORE</span>
            <span className={`text-[11px] font-semibold ${theme.color}`}>{theme.label}</span>
          </div>
        </div>
        {(breakdown || explanationList.length > 0) && (
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="text-[10px] font-mono text-zinc-500 hover:text-zinc-200 px-2 py-0.5 rounded border border-zinc-800 hover:border-zinc-600 transition-colors"
          >
            {expanded ? 'Hide' : 'Factors'}
          </button>
        )}
      </div>

      {expanded && (
        <div className="mt-2.5 pt-2.5 border-t border-zinc-800/60 space-y-2 text-xs">
          {explanationList.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {explanationList.map((item, idx) => (
                <span key={idx} className="inline-block px-1.5 py-0.5 rounded text-[10px] font-mono text-zinc-400 border border-zinc-800 bg-zinc-900">
                  {item}
                </span>
              ))}
            </div>
          )}
          {breakdown && (
            <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] font-mono text-zinc-400">
              <div>Skills: <span className="text-zinc-200">{breakdown.skillScore}%</span></div>
              <div>Hackathon: <span className="text-zinc-200">{breakdown.hackathonScore}%</span></div>
              <div>Role Fit: <span className="text-zinc-200">{breakdown.roleScore}%</span></div>
              <div>Location: <span className="text-zinc-200">{breakdown.locationScore}%</span></div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MatchScoreBadge;
