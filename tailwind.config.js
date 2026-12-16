/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Raleway', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      colors: {
        night: {
          bg: '#11161D',
          card: '#1A202C',
          elevated: '#212936',
          border: '#2A3444',
          text: '#E6EDF3',
          muted: '#94A3B8',
        },
        paper: {
          bg: '#FAF9F6',
          card: '#FFFFFF',
          elevated: '#F3F4F6',
          border: '#E2E8F0',
          text: '#1E293B',
          muted: '#64748B',
        },
      },
    },
  },
  plugins: [],
};
