/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#1f5fff',
          light: '#79a7ff',
        },
        panel: {
          light: '#ffffff',
          dark: '#172332',
        },
        border: {
          light: '#d6deea',
          dark: '#2e4159',
        },
        ink: {
          light: '#1f2e43',
          dark: '#e9f0fc',
        },
        muted: {
          light: '#6f7d92',
          dark: '#9eb0cb',
        },
      },
    },
  },
  plugins: [],
  darkMode: 'class',
}
