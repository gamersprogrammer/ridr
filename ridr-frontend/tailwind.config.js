/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Core Campus Brand Colors
        'brand-green': '#146321',    // Your signature accent
        'premium-white': '#fafafa',  // Your layout background canvas
        'card-surface': '#ffffff',   // Flat white Google-style surfaces
      }
    },
  },
  plugins: [],
}