/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class', // 👈 activa dark mode con class="dark"
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui'], // 👈 opcional: fuente base elegante
      },
      colors: {
        primary: {
          DEFAULT: '#004B87', // azul institucional
          light: '#005fa5',
          dark: '#003366',
        },
        secondary: {
          DEFAULT: '#FF6F00', // naranja institucional
          light: '#FF8C00',
          dark: '#CC5800',
        },
      },
      boxShadow: {
        'soft': '0 4px 14px rgba(0, 0, 0, 0.08)',
      },
      transitionDuration: {
        400: '400ms',
      }
    },
  },
  plugins: [
    require('@tailwindcss/forms'), // 👈 mejora estilos de inputs, selects y date pickers
  ],
}
