/** @type {import('tailwindcss').Config} */
export default {
  content: ['./popup.html', './settings.html', './offscreen.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          500: '#6366f1',
          600: '#4f46e5',
          900: '#312e81',
        },
      },
      boxShadow: {
        soft: '0 8px 30px rgba(15, 23, 42, 0.12)',
      },
    },
  },
  plugins: [],
};
