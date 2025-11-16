/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Custom color palette inspired by retro computing aesthetics
        cyber: {
          50: '#f0f4ff',
          100: '#dce6ff',
          200: '#c0d4ff',
          300: '#94b8ff',
          400: '#6090ff',
          500: '#3b6eff',
          600: '#1e4df5',
          700: '#153ae1',
          800: '#1631b6',
          900: '#182d8f',
          950: '#121f57',
        },
        neon: {
          pink: '#ff006e',
          blue: '#00f0ff',
          green: '#00ff9f',
          purple: '#c77dff',
          orange: '#ff9e00',
        },
      },
      fontFamily: {
        sans: ['Work Sans', 'sans-serif'],
        display: ['Lexend', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-cyber': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        'gradient-sunset': 'linear-gradient(to right, #fa709a 0%, #fee140 100%)',
        'gradient-ocean': 'linear-gradient(to right, #2e3192 0%, #1bffff 100%)',
      },
    },
  },
  plugins: [],
}
