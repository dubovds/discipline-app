/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [require('nativewind/preset')],
  content: ['./App.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0A0A0A',
        card: '#111111',
        accent: '#2EEA72',
        muted: '#2A2A2A',
        text: '#F3F3F3',
        textSecondary: '#A3A3A3',
        danger: '#E63946',
      },
    },
  },
  plugins: [],
};
