/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Sustainable earthy palette
        sage: {
          50: '#f4f7f3', 100: '#e6ede2', 200: '#cddcc6', 300: '#a9c19e',
          400: '#82a376', 500: '#628857', 600: '#4d6e44', 700: '#3f5938',
          800: '#354830', 900: '#2c3b29',
        },
        sand: {
          50: '#fbf8f3', 100: '#f4ecdc', 200: '#e9d7b6', 300: '#dcbd8b',
          400: '#cea063', 500: '#bf8a48', 600: '#a4713d', 700: '#825833',
          800: '#6a482f', 900: '#583c29',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 24px -8px rgba(0,0,0,0.08)',
        glow: '0 0 0 4px rgba(130, 163, 118, 0.18)',
      },
      backdropBlur: { xs: '2px' },
      animation: {
        'fade-in': 'fadeIn .35s ease both',
        'slide-up': 'slideUp .35s ease both',
        shimmer: 'shimmer 1.4s linear infinite',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        slideUp: { '0%': { opacity: 0, transform: 'translateY(8px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        shimmer: { '0%': { backgroundPosition: '-1000px 0' }, '100%': { backgroundPosition: '1000px 0' } },
      },
    },
  },
  plugins: [],
};
