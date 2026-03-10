/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        dark: {
          bg: '#050505',
          card: '#09090b',
          border: '#27272a',
          hover: '#121215',
        },
        emerald: {
          500: '#10b981',
          400: '#34d399',
        }
      },
    }
  },
  plugins: []
}