import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cellar: {
          950: '#0d0a06',
          900: '#14100c',
          850: '#1a150f',
          800: '#221b13',
          700: '#2f2619',
          600: '#3d3122',
          slate: '#211c16',
        },
        must: {
          DEFAULT: '#d98a3d',
          light: '#e8a85e',
          deep: '#b96d27',
          glow: '#f0b667',
        },
        bloom: {
          DEFAULT: '#9bcf6a',
          light: '#b6e088',
          deep: '#6fa83f',
        },
        ruin: '#d4583e',
        parch: {
          DEFAULT: '#ece0cb',
          dim: '#b9a888',
          faint: '#8a7c64',
        },
      },
      fontFamily: {
        display: ['var(--font-yeseva)', 'Georgia', 'serif'],
        body: ['var(--font-figtree)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-jetbrains)', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        jar: '0 30px 60px -20px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.06)',
        shelf: '0 12px 30px -12px rgba(0,0,0,0.6)',
      },
      keyframes: {
        bubble: {
          '0%': { transform: 'translateY(0) scale(1)', opacity: '0' },
          '15%': { opacity: '0.7' },
          '100%': { transform: 'translateY(-120px) scale(0.4)', opacity: '0' },
        },
        sway: {
          '0%,100%': { transform: 'translateX(-2px)' },
          '50%': { transform: 'translateX(2px)' },
        },
        risewisp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '50%': { opacity: '0.5' },
          '100%': { transform: 'translateY(-40px)', opacity: '0' },
        },
      },
      animation: {
        bubble: 'bubble 4s ease-in infinite',
        sway: 'sway 7s ease-in-out infinite',
        risewisp: 'risewisp 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
