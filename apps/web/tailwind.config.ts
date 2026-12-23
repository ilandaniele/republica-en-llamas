import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      minHeight: { screen: '100dvh' },
      colors: {
        celeste: {
          DEFAULT: '#74ACDF',
          dark: '#2E6DA4',
          light: '#B8D9F0',
        },
        asado: '#8B4513',
        mate: '#4A7C3F',
        peso: '#888888',
        nightBlue: '#0D1B2A',
        concrete: '#2A2A2A',
        navy: {
          50: '#eef2f8',
          100: '#dfe6f0',
          200: '#c0cbda',
          300: '#7d90ad',
          400: '#4a5d7f',
          500: '#31415f',
          600: '#233049',
          700: '#1a2438',
          800: '#131b2c',
          900: '#0a101d',
        },
        crimson: {
          50: '#fff1ef',
          100: '#ffe0db',
          200: '#ffc2b9',
          300: '#ffa091',
          400: '#ff7b6b',
          500: '#d63a2f',
          600: '#b92e25',
          700: '#8f231c',
          800: '#6a1913',
          900: '#45100c',
        },
        gold: {
          100: '#fff3d9',
          200: '#ffe5b0',
          300: '#ffce6b',
          400: '#f7b733',
          500: '#e0a32b',
          600: '#b9861f',
          dark: '#b9861f',
        },
        smoke: {
          50: '#fafbfd',
          100: '#f3f5f9',
          200: '#dce3ed',
          300: '#c0cbda',
          400: '#a0aec2',
          500: '#93a2b8',
          600: '#8e9db3',
          800: '#202020',
          900: '#111111',
        },
      },
      fontFamily: {
        serif: ['var(--font-readable)'],
        mono: ['var(--font-readable)'],
        sans: ['var(--font-readable)'],
        classic: ['Playfair Display', 'Georgia', 'serif'],
        code: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      keyframes: {
        'fire-flicker': {
          '0%, 100%': { transform: 'scaleY(1) scaleX(1)', opacity: '0.8' },
          '25%': { transform: 'scaleY(1.1) scaleX(0.95)', opacity: '1' },
          '50%': { transform: 'scaleY(0.9) scaleX(1.05)', opacity: '0.7' },
          '75%': { transform: 'scaleY(1.05) scaleX(0.98)', opacity: '0.9' },
        },
        'smoke-rise': {
          '0%': { transform: 'translateY(0) scale(1)', opacity: '0.6' },
          '100%': { transform: 'translateY(-60px) scale(1.5)', opacity: '0' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%': { transform: 'translateX(-2px)' },
          '40%': { transform: 'translateX(2px)' },
          '60%': { transform: 'translateX(-2px)' },
          '80%': { transform: 'translateX(2px)' },
        },
        'pulse-red': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(204, 34, 34, 0)' },
          '50%': { boxShadow: '0 0 20px 10px rgba(204, 34, 34, 0.4)' },
        },
        'number-flash': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.4' },
        },
        ripple: {
          '0%': { transform: 'scale(0)', opacity: '0.5' },
          '100%': { transform: 'scale(2.5)', opacity: '0' },
        },
        'bar-flash-up': {
          '0%, 100%': { filter: 'brightness(1)' },
          '30%': { filter: 'brightness(1.8) saturate(1.5)', backgroundColor: '#4ade80' },
        },
        'bar-flash-down': {
          '0%, 100%': { filter: 'brightness(1)' },
          '30%': { filter: 'brightness(1.8) saturate(1.5)', backgroundColor: '#ef4444' },
        },
        'ticker-scroll': {
          '0%': { transform: 'translateX(100vw)' },
          '100%': { transform: 'translateX(-200%)' },
        },
        'pixel-float': {
          '0%, 100%': { transform: 'translateY(0px)', opacity: '1' },
          '50%': { transform: 'translateY(-12px)', opacity: '0.7' },
          '100%': { transform: 'translateY(-24px)', opacity: '0' },
        },
        'pixel-rise': {
          '0%': { transform: 'translateY(0)', opacity: '0.8' },
          '100%': { transform: 'translateY(-30px)', opacity: '0' },
        },
        'blink-star': {
          '0%, 100%': { opacity: '0.2' },
          '50%': { opacity: '1' },
        },
        'pixel-fire': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '33%': { transform: 'translateY(-3px)' },
          '66%': { transform: 'translateY(-6px)' },
        },
        'crisis-ticker-flash': {
          '0%, 100%': { backgroundColor: '#CC2200' },
          '50%': { backgroundColor: '#8B0000' },
        },
        'colectivo-move': {
          '0%': { transform: 'translateX(-120px)' },
          '100%': { transform: 'translateX(900px)' },
        },
        'idle-look': {
          '0%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(2px)' },
          '75%': { transform: 'translateX(-2px)' },
          '100%': { transform: 'translateX(0)' },
        },
      },
      animation: {
        'fire-flicker': 'fire-flicker 0.8s ease-in-out infinite',
        'smoke-rise': 'smoke-rise 3s ease-out infinite',
        'screen-shake': 'shake 0.5s ease-in-out',
        'pulse-red': 'pulse-red 2s ease-in-out infinite',
        'number-flash': 'number-flash 0.5s ease-in-out',
        ripple: 'ripple 0.4s ease-out',
        'bar-flash-up': 'bar-flash-up 0.6s ease-out',
        'bar-flash-down': 'bar-flash-down 0.6s ease-out',
        'ticker-scroll': 'ticker-scroll 18s linear infinite',
        'pixel-float': 'pixel-float 1.5s ease-out forwards',
        'pixel-rise': 'pixel-rise 1.2s ease-out forwards',
        'blink-star': 'blink-star 2s ease-in-out infinite',
        'pixel-fire': 'pixel-fire 0.5s ease-in-out infinite',
        'crisis-ticker-flash': 'crisis-ticker-flash 1s ease-in-out infinite',
        'colectivo-move': 'colectivo-move 30s linear infinite',
        'idle-look': 'idle-look 0.8s ease-in-out',
      },
      backgroundImage: {
        noise:
          "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.1'/%3E%3C/svg%3E\")",
      },
    },
  },
  plugins: [],
};

export default config;
