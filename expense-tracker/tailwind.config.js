/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#F2F4F8',
        surface: '#FFFFFF',
        ink: {
          DEFAULT: '#10131A',
          muted: '#5B6472',
          faint: '#9AA2B1'
        },
        line: '#E3E7EE',
        brand: {
          DEFAULT: '#1B2A4A',
          soft: '#2C3E63',
          faint: '#E8EBF3'
        },
        signal: {
          DEFAULT: '#C98A2C',
          soft: '#F4E3C6'
        },
        success: {
          DEFAULT: '#1E8E6B',
          soft: '#DCF1E9'
        },
        warning: {
          DEFAULT: '#C97A2B',
          soft: '#F7E6D2'
        },
        critical: {
          DEFAULT: '#B8433C',
          soft: '#F6DEDC'
        },
        info: {
          DEFAULT: '#2C5AA0',
          soft: '#DEE8F7'
        }
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace']
      },
      borderRadius: {
        DEFAULT: '10px',
        lg: '14px',
        xl: '18px'
      },
      boxShadow: {
        card: '0 1px 2px rgba(16,19,26,0.04), 0 1px 12px rgba(16,19,26,0.04)'
      }
    }
  },
  plugins: []
}
