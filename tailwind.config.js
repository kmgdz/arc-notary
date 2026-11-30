/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F3F5F7',
        surface: '#FFFFFF',
        ink: '#101820',
        mist: '#5B6773',
        line: '#D5DBE1',
        stamp: '#C8321E',
        verified: '#1F7A4D',
        notice: '#FFF4DB',
        'notice-ink': '#6B4500',
        error: '#B42318',
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'ui-sans-serif', 'sans-serif'],
        serif: ['"IBM Plex Serif"', 'ui-serif', 'Georgia', 'serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'Menlo', 'monospace'],
      },
    },
  },
  plugins: [],
}
