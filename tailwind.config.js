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
        brand: {
          sand: '#F8F9FA', // soft cream-milk light background
          forest: '#4F46E5', // rich premium indigo instead of forest green
          gold: '#3B82F6', // premium blue instead of gold
          charcoal: '#0F172A', // slate-900 deep dark body for dark theme
          slate: '#1E293B', // slate-800 card color for dark theme
          primary: '#4F46E5', // override primary to indigo-600
          accent: '#2563EB' // override accent to blue-600
        }
      },
      fontFamily: {
        serif: ['Lora', 'Playfair Display', 'serif'],
        sans: ['Inter', 'Outfit', 'sans-serif']
      }
    },
  },
  plugins: [],
}
