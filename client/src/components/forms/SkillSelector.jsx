// ============================================================
// SKILL SELECTOR COMPONENT
// Allows users to add skills with a chosen proficiency level
// (Beginner, Intermediate, Advanced).
// Renders removable pills with level indicators.
// ============================================================
import React, { useState } from 'react';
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
    // Prevent duplicate skill names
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
      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
        Technical Skills & Proficiency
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
          className="flex-1 rounded-xl border border-gray-200 py-2 px-3.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none"
        />

        <select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          className="rounded-xl border border-gray-200 py-2 px-3 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none bg-white text-gray-700 font-medium"
        >
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>

        <button
          type="button"
          onClick={handleAdd}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-colors flex items-center justify-center gap-1"
        >
          + Add
        </button>
      </div>

      {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

      {/* Removable Skills Pills Container */}
      <div className="flex flex-wrap gap-2 pt-1 min-h-[38px] p-2 bg-gray-50/60 rounded-xl border border-dashed border-gray-200">
        {skills.length === 0 ? (
          <span className="text-xs text-gray-400 italic self-center">
            No skills added yet. Type a skill above and click Add.
          </span>
        ) : (
          skills.map((skill, idx) => (
            <span
              key={idx}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold ${getSkillLevelColor(
                skill.level
              )} shadow-sm`}
            >
              <span>{skill.name}</span>
              <span className="text-[10px] opacity-75 font-normal">({skill.level})</span>
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                className="hover:opacity-75 text-sm font-bold ml-1 focus:outline-none"
                aria-label={`Remove ${skill.name}`}
              >
                ×
              </button>
            </span>
          ))
        )}
      </div>
    </div>
  );
};

export default SkillSelector;

