// frontend/tailwind.config.js
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        gray: {
          950: '#0a0d14',
          900: '#10141f',
          800: '#1e2a42',
        }
      }
    }
  },
  plugins: []
}