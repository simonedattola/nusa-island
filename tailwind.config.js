/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        nusa: {
          black: '#000000',
          border: 'rgba(255,255,255,0.10)',
          muted: 'rgba(255,255,255,0.55)',
          soft: 'rgba(255,255,255,0.75)',
          accent: '#FF9F0A',
          green: '#30D158',
          red: '#FF453A',
          blue: '#0A84FF',
        },
      },
      fontFamily: {
        sans: ['"SF Pro Display"', '"Segoe UI Variable"', 'Segoe UI', 'system-ui', 'sans-serif'],
        mono: ['"SF Mono"', 'Cascadia Mono', 'Consolas', 'monospace'],
      },
      boxShadow: {
        island: '0 8px 32px rgba(0,0,0,0.45), 0 2px 8px rgba(0,0,0,0.35)',
      },
      borderRadius: {
        island: '28px',
      },
    },
  },
  plugins: [],
};
