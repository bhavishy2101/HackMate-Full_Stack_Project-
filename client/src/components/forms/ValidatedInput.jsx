// ============================================================
// VALIDATED INPUT COMPONENT - Dark Zinc Design System
// ============================================================
import React from 'react';

export const ValidatedInput = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  onBlur,
  error,
  placeholder,
  required = false,
  disabled = false,
  helperText,
  rows = 4,
  options = [],
  icon,
  className = '',
}) => {
  const baseInputStyles = `w-full rounded-md border transition-all text-sm outline-none font-mono ${
    error
      ? 'border-rose-700 focus:border-rose-500 bg-rose-500/5 text-zinc-100 placeholder-zinc-600'
      : 'border-zinc-800 focus:border-zinc-600 bg-zinc-950 text-zinc-100 placeholder-zinc-600'
  } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`;

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label htmlFor={name} className="block text-xs font-semibold text-zinc-400">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}

      <div className="relative">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
            {icon}
          </div>
        )}

        {type === 'textarea' ? (
          <textarea
            id={name}
            name={name}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            placeholder={placeholder}
            disabled={disabled}
            rows={rows}
            className={`${baseInputStyles} p-3.5 ${icon ? 'pl-10' : ''}`}
          />
        ) : type === 'select' ? (
          <select
            id={name}
            name={name}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            disabled={disabled}
            className={`${baseInputStyles} py-2.5 px-3.5 ${icon ? 'pl-10' : ''} bg-zinc-950`}
          >
            {options.map((opt) => (
              <option key={opt.value ?? opt} value={opt.value ?? opt} className="bg-zinc-900 text-zinc-100">
                {opt.label ?? opt}
              </option>
            ))}
          </select>
        ) : (
          <input
            id={name}
            name={name}
            type={type}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            placeholder={placeholder}
            disabled={disabled}
            className={`${baseInputStyles} py-2.5 px-3.5 ${icon ? 'pl-10' : ''}`}
          />
        )}
      </div>

      {error ? (
        <p className="text-xs text-rose-400 font-medium flex items-center gap-1">
          <svg className="w-3.5 h-3.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
          {error}
        </p>
      ) : helperText ? (
        <p className="text-xs text-zinc-500">{helperText}</p>
      ) : null}
    </div>
  );
};

export default ValidatedInput;
