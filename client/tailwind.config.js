/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        surface: {
          950: '#F8FAFF',
          900: '#FFFFFF',
          850: '#EFF6FF',
          800: '#DBEAFE',
        },
        accent: {
          DEFAULT: '#2563EB',
          hover: '#1D4ED8',
          subtle: 'rgba(37, 99, 235, 0.10)',
        },
        primary:   { DEFAULT: '#2563EB', hover: '#1D4ED8', light: 'rgba(37, 99, 235, 0.10)' },
        secondary: { DEFAULT: '#09090B', light: '#EFF6FF' },
        success:   '#2563EB',
        warning:   '#1D4ED8',
        danger:    '#09090B',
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
