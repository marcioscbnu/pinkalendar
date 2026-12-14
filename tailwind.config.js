/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#060408',
        pinkArt: '#ff1e8a',
        purpleArt: '#7c1fff',
      },
    },
  },
  plugins: [],
};
