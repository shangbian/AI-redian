/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
      },
      colors: {
        background: '#0C0E16',
        surface: '#131720',
        surfaceHover: '#1A1E2A',
        border: '#1D2235',
        borderHover: '#2A2F45',
        text: '#E8EBF4',
        textSecondary: '#7E8BA8',
        textMuted: '#4A5170',
        card: '#131720',
        cardHover: '#1A1E2A',
        primary: '#8B5CF6',
        primaryHover: '#7C3AED',
        primaryMuted: 'rgba(139, 92, 246, 0.1)',
        primaryBorder: 'rgba(139, 92, 246, 0.2)',
        hotness: { high: '#EF4444', medium: '#F59E0B', low: '#4A5170' },
        success: '#22C55E',
        warning: '#F59E0B',
        danger: '#EF4444',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { opacity: '0', transform: 'translateY(8px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        pulseSoft: { '0%, 100%': { opacity: '0.6' }, '50%': { opacity: '1' } },
      },
      boxShadow: {
        'card': '0 1px 3px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.3)',
        'card-hover': '0 4px 16px rgba(0,0,0,0.4), 0 2px 8px rgba(139,92,246,0.06)',
        'primary-glow': '0 0 20px rgba(139,92,246,0.15)',
      },
    },
  },
  plugins: [],
}
