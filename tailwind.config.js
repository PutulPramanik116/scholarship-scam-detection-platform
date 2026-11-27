/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#F0F4F8',
          100: '#D9E2EC',
          200: '#BCCCDC',
          300: '#9FB3C8',
          400: '#829AB1',
          500: '#627D98',
          600: '#486581',
          700: '#334E68',
          800: '#1E3A5F',
          900: '#0F1E36',
          950: '#0A1424',
        },
        brand: {
          dark: '#0A1128',
          primary: '#1E3A8A', // Deep navy/blue
          indigo: '#4F46E5',  // Indigo
          cyan: '#06B6D4',    // Cyan accent
          bg: '#F8FAFC',      // Very light blue-grey
        },
        risk: {
          low: '#10B981',    // Emerald Green
          medium: '#F59E0B', // Amber
          high: '#EF4444',   // Red
        }
      },
    },
  },
  plugins: [],
};
