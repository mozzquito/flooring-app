import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        wood: {
          50:  '#fdf8f0',
          100: '#f9edd8',
          200: '#f0d5a8',
          300: '#e5b870',
          400: '#d9953e',
          500: '#c97a22',
          600: '#a8611a',
          700: '#8a4b17',
          800: '#6e3c18',
          900: '#5a3217',
        },
        charcoal: {
          800: '#1c1c1c',
          900: '#111111',
        },
      },
      fontFamily: {
        sans: ['Sarabun', 'IBM Plex Sans Thai', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
export default config
