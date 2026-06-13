/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'traffic-dark': '#0f172a',
        'traffic-card': '#1e293b',
        'traffic-border': '#334155',
        'traffic-text': '#f8fafc',
        'traffic-muted': '#94a3b8',
        'feu-rouge': '#dc2626',
        'feu-jaune': '#f59e0b',
        'feu-vert': '#16a34a',
        'mode-matin': '#3b82f6',
        'mode-pointe': '#f97316',
        'mode-urgence': '#ef4444',
        'mode-nuit': '#8b5cf6',
      },
      animation: {
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow-green': 'glow-green 1.5s ease-in-out infinite alternate',
        'glow-red': 'glow-red 1.5s ease-in-out infinite alternate',
        'glow-yellow': 'glow-yellow 1s ease-in-out infinite',
        'dash': 'dash 20s linear infinite',
      },
      keyframes: {
        'glow-green': {
          '0%': { boxShadow: '0 0 5px #16a34a, 0 0 10px #16a34a' },
          '100%': { boxShadow: '0 0 20px #16a34a, 0 0 30px #16a34a, 0 0 40px #16a34a' },
        },
        'glow-red': {
          '0%': { boxShadow: '0 0 5px #dc2626, 0 0 10px #dc2626' },
          '100%': { boxShadow: '0 0 20px #dc2626, 0 0 30px #dc2626, 0 0 40px #dc2626' },
        },
        'glow-yellow': {
          '0%, 100%': { boxShadow: '0 0 5px #f59e0b, 0 0 10px #f59e0b', opacity: '1' },
          '50%': { boxShadow: '0 0 20px #f59e0b, 0 0 30px #f59e0b', opacity: '0.7' },
        },
        'dash': {
          'to': { strokeDashoffset: '-1000' },
        },
      },
    },
  },
  plugins: [],
}