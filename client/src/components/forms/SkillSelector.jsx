// ============================================================
// SKILL SELECTOR COMPONENT - Dark Zinc Design System
// ============================================================
import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { getSkillLevelColor } from '../../utils/helpers';

export const SkillSelector = ({ skills = [], onChange }) => {
  const [skillName, setSkillName] = useState('');
  const [level, setLevel] = useState('Intermediate');
  const [error, setError] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    const trimmed = skillName.trim();
    if (!trimmed) {
      setError('Skill name cannot be empty');
      return;
    }
    if (skills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      setError('Skill already added');
      return;
    }

    const updated = [...skills, { name: trimmed, level }];
    onChange(updated);
    setSkillName('');
    setLevel('Intermediate');
    setError('');
  };

  const handleRemove = (indexToRemove) => {
    const updated = skills.filter((_, idx) => idx !== indexToRemove);
    onChange(updated);
  };

  return (
    <div className="space-y-3">
      <label className="block text-xs font-semibold text-zinc-400">
        Technical Skills &amp; Proficiency
      </label>

      {/* Input Row */}
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={skillName}
          onChange={(e) => {
            setSkillName(e.target.value);
            if (error) setError('');
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAdd(e);
            }
          }}
          placeholder="e.g. React, Python, Docker, Figma"
          className="flex-1 rounded-md border border-zinc-800 bg-surface-950 text-zinc-100 placeholder-zinc-600 py-2 px-3.5 text-sm font-mono focus:border-zinc-600 outline-none"
        />

        <select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          className="rounded-md border border-zinc-800 bg-surface-950 py-2 px-3 text-sm font-mono focus:border-zinc-600 outline-none text-zinc-200 font-medium"
        >
          <option value="Beginner" className="bg-zinc-900">Beginner</option>
          <option value="Intermediate" className="bg-zinc-900">Intermediate</option>
          <option value="Advanced" className="bg-zinc-900">Advanced</option>
        </select>

        <button
          type="button"
          onClick={handleAdd}
          className="px-4 py-2 bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-semibold rounded-md transition-colors flex items-center justify-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" />
          Add
        </button>
      </div>

      {error && <p className="text-xs text-rose-400 font-medium">{error}</p>}

      {/* Removable Skills Container */}
      <div className="flex flex-wrap gap-2 pt-1 min-h-[42px] p-2.5 bg-surface-950/60 rounded-md border border-dashed border-zinc-800">
        {skills.length === 0 ? (
          <span className="text-xs font-mono text-zinc-500 self-center">
            No skills added yet. Type a skill above and click Add.
          </span>
        ) : (
          skills.map((skill, idx) => (
            <span
              key={idx}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-mono font-medium ${getSkillLevelColor(
                skill.level
              )}`}
            >
              <span>{skill.name}</span>
              <span className="text-[10px] opacity-75">({skill.level})</span>
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                className="hover:opacity-75 ml-0.5 focus:outline-none"
                aria-label={`Remove ${skill.name}`}
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))
        )}
      </div>
    </div>
  );
};

export default SkillSelector;
