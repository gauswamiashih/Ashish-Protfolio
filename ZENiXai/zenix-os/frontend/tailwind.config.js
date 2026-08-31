/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        jarvis: {
          cyan: '#00f5ff',
          blue: '#0a192f',
          dark: '#020617',
          red: '#ff2a2a',
        }
      },
      fontFamily: {
        mono: ['Share Tech Mono', 'monospace'],
        orbitron: ['Orbitron', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
