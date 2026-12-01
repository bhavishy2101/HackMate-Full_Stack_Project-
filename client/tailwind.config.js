/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
        talina: ['Talina', 'Syne', 'Plus Jakarta Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        studio: {
          DEFAULT: '#1638FF',
          hover: '#0F2CE0',
          deep: '#1226A8',
          soft: '#EEF2FF',
        },
        surface: {
          950: '#FFFFFF',
          900: '#FFFFFF',
          850: '#F8FAFF',
          800: '#EEF2FF',
        },
        accent: {
          DEFAULT: '#1638FF',
          hover: '#0F2CE0',
          subtle: 'rgba(22, 56, 255, 0.08)',
        },
        primary:   { DEFAULT: '#1638FF', hover: '#0F2CE0', light: 'rgba(22, 56, 255, 0.08)' },
        secondary: { DEFAULT: '#0F172A', light: '#EEF2FF' },
        success:   '#1638FF',
        warning:   '#1226A8',
        danger:    '#0F172A',
      },
      animation: {
        'slide-down':     'slideDown 0.2s ease-out',
        'fade-in':        'fadeIn 0.3s ease-in',
        'float-slow':     'floatSlow 6s ease-in-out infinite',
        'float-reverse':  'floatReverse 7s ease-in-out infinite',
        orbit:            'spinOrbit 28s linear infinite',
        'orbit-reverse':  'spinOrbitReverse 20s linear infinite',
        'slide-up':       'slideUp 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      },
      keyframes: {
        slideDown:       { from: { opacity: '0', transform: 'translateY(-10px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        fadeIn:          { from: { opacity: '0' }, to: { opacity: '1' } },
        floatSlow:       { '0%,100%': { transform: 'translateY(0px) rotate(0deg)' }, '50%': { transform: 'translateY(-10px) rotate(1.5deg)' } },
        floatReverse:    { '0%,100%': { transform: 'translateY(0px) rotate(0deg)' }, '50%': { transform: 'translateY(9px) rotate(-1.5deg)' } },
        spinOrbit:       { from: { transform: 'rotate(0deg)' }, to: { transform: 'rotate(360deg)' } },
        spinOrbitReverse:{ from: { transform: 'rotate(360deg)' }, to: { transform: 'rotate(0deg)' } },
        slideUp:         { from: { opacity: '0', transform: 'translateY(6px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
      },
    },
  },
  plugins: [],
};
