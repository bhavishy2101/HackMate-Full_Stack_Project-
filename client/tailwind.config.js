/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        display: ['Fraunces', 'Plus Jakarta Sans', 'serif'],
        talina: ['Fraunces', 'Plus Jakarta Sans', 'serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        studio: {
          DEFAULT: '#312E81',
          hover: '#1E1B4B',
          deep: '#1E1B4B',
          soft: '#EEF2FF',
        },
        surface: {
          950: '#FAFAF9',
          900: '#FFFFFF',
          850: '#F5F5F4',
          800: '#E7E5E4',
        },
        accent: {
          DEFAULT: '#4338CA',
          hover: '#312E81',
          subtle: 'rgba(67, 56, 202, 0.08)',
        },
        primary:   { DEFAULT: '#4338CA', hover: '#312E81', light: 'rgba(67, 56, 202, 0.08)' },
        secondary: { DEFAULT: '#D97706', light: '#FEF3C7' },
        success:   '#059669',
        warning:   '#D97706',
        danger:    '#DC2626',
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
