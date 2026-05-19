/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        gold: {
          50: '#fffbeb', 100: '#fef3c7', 200: '#fde68a', 300: '#fcd34d',
          400: '#fbbf24', 500: '#f59e0b', 600: '#d97706', 700: '#b45309',
          800: '#92400e', 900: '#78350f',
        },
        amber: {
          glow: '#ffb347',
        },
        vesak: {
          bg: '#0a0608',
          card: '#120d10',
          border: '#2a1f25',
          gold: '#f4c542',
          amber: '#ff9f1c',
          rose: '#c9184a',
          lotus: '#ff6b9d',
          deep: '#1a0e15',
        },
      },
      fontFamily: {
        display: ['var(--font-cinzel)', 'serif'],
        body: ['var(--font-cormorant)', 'serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      animation: {
        'glow-pulse': 'glowPulse 3s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'spin-slow': 'spin 8s linear infinite',
        'lantern-sway': 'sway 4s ease-in-out infinite',
      },
      keyframes: {
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(244,197,66,0.3), 0 0 40px rgba(244,197,66,0.1)' },
          '50%': { boxShadow: '0 0 40px rgba(244,197,66,0.6), 0 0 80px rgba(244,197,66,0.2)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
        sway: {
          '0%, 100%': { transform: 'rotate(-2deg)' },
          '50%': { transform: 'rotate(2deg)' },
        },
      },
      backgroundImage: {
        'gold-shimmer': 'linear-gradient(90deg, transparent 0%, rgba(244,197,66,0.4) 50%, transparent 100%)',
        'vesak-gradient': 'radial-gradient(ellipse at top, #1a0e15 0%, #0a0608 60%)',
      },
    },
  },
  plugins: [],
};
