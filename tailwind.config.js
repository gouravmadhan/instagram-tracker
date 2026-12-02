/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Surfaces, from the page background up to floating layers
        canvas: '#0A0A10',
        surface: '#11111A',
        raised: '#171722',
        overlay: '#1E1E2B',
        // Borders
        line: '#242433',
        'line-strong': '#33334A',
        // Text
        fg: '#EDEDF3',
        'fg-muted': '#A4A4B8',
        'fg-faint': '#6F6F84',
        // Semantic accents
        brand: { DEFAULT: '#7C6FFF', hover: '#9186FF', press: '#6A5DF0' },
        success: '#34D399',
        danger: '#F87171',
        warning: '#FBBF24',
        info: '#60A5FA',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      opacity: { 8: '0.08', 12: '0.12' },
      boxShadow: {
        card: '0 1px 0 0 rgba(255,255,255,0.03) inset, 0 10px 28px -16px rgba(0,0,0,0.7)',
        pop: '0 24px 60px -16px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.05)',
        glow: '0 0 0 1px rgba(124,111,255,0.45), 0 8px 30px -10px rgba(124,111,255,0.5)',
      },
      keyframes: {
        'page-in': { from: { opacity: 0, transform: 'translateY(6px)' }, to: { opacity: 1, transform: 'none' } },
        'toast-in': { from: { opacity: 0, transform: 'translateY(-8px) scale(.98)' }, to: { opacity: 1, transform: 'none' } },
        'pop-in': { from: { opacity: 0, transform: 'scale(.96)' }, to: { opacity: 1, transform: 'none' } },
        'sheet-in': { from: { transform: 'translateY(100%)' }, to: { transform: 'none' } },
        'fade-in': { from: { opacity: 0 }, to: { opacity: 1 } },
        indeterminate: { '0%': { transform: 'translateX(-100%)' }, '100%': { transform: 'translateX(250%)' } },
      },
      animation: {
        'page-in': 'page-in .22s ease-out both',
        'toast-in': 'toast-in .2s ease-out both',
        'pop-in': 'pop-in .16s ease-out both',
        'sheet-in': 'sheet-in .26s cubic-bezier(.22,1,.36,1) both',
        'fade-in': 'fade-in .16s ease-out both',
        indeterminate: 'indeterminate 1.3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
