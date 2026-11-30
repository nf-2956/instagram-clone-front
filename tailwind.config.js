import daisyui from 'daisyui';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Outfit Variable"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [daisyui],
  daisyui: {
    darkTheme: 'vibly-dark',
    themes: [
      {
        // Vibly brand. Lime is a FILL colour (buttons, active rail item, story ring).
        // Lime text is unreadable on light backgrounds, so for text / icons use `accent`
        // (dark olive in light mode, lime in dark mode).
        vibly: {
          primary: '#b6f23c',
          'primary-content': '#141a05',
          secondary: '#232526',
          'secondary-content': '#fafaf7',
          accent: '#4d7a00',
          'accent-content': '#ffffff',
          neutral: '#17181a',
          'neutral-content': '#fafaf7',
          'base-100': '#fcfcfa',
          'base-200': '#f2f3ee',
          'base-300': '#e1e3db',
          'base-content': '#17181a',
          info: '#2563eb',
          'info-content': '#ffffff',
          success: '#4d7a00',
          'success-content': '#ffffff',
          warning: '#b45309',
          'warning-content': '#ffffff',
          error: '#dc2f3c',
          'error-content': '#ffffff',
          '--rounded-box': '1rem',
          '--rounded-btn': '9999px',
          '--rounded-badge': '9999px',
          '--btn-focus-scale': '0.97',
        },
      },
      {
        'vibly-dark': {
          primary: '#b6f23c',
          'primary-content': '#141a05',
          secondary: '#2a2b2f',
          'secondary-content': '#ecede8',
          accent: '#b6f23c',
          'accent-content': '#141a05',
          neutral: '#ecede8',
          'neutral-content': '#121214',
          'base-100': '#121214',
          'base-200': '#1b1b1e',
          'base-300': '#2b2b30',
          'base-content': '#ecede8',
          info: '#60a5fa',
          'info-content': '#0b1220',
          success: '#b6f23c',
          'success-content': '#141a05',
          warning: '#fbbf24',
          'warning-content': '#1a1205',
          error: '#ff5c66',
          'error-content': '#1a0507',
          '--rounded-box': '1rem',
          '--rounded-btn': '9999px',
          '--rounded-badge': '9999px',
          '--btn-focus-scale': '0.97',
        },
      },
    ],
  },
};
