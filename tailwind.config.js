/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"PT Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        // IIHMR Bangalore: navy and periwinkle from iihmrbangalore.edu.in
        gray: { 400: '#73767F', 500: '#626262' },
        blue: {
          50: '#F0F2FD', 100: '#E1E5FB', 200: '#C6CDF7', 300: '#A5B0F2', 400: '#8292EC',
          500: '#6074E6', 600: '#00226D', 700: '#091650', 800: '#060F38', 900: '#040A28',
        },
        brandGreen: '#004d30', // From your second image
        brandPink: '#ffcccc',  // From your first image
      }
    },
  },
  plugins: [],
}