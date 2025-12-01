/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
          950: '#172554',
        },
      },
      animation: {
        'glow': 'glow 2s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'slide-up': 'slideUp 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
        'fade-in': 'fadeIn 0.8s ease-out',
        'scale-in': 'scaleIn 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'bounce-soft': 'bounceSoft 2s ease-in-out infinite',
        'rotate': 'rotate 20s linear infinite',
        'gradient-bg': 'gradient-bg 15s ease infinite',
        'gradient-shift': 'gradient-shift 3s ease infinite',
        'aurora': 'aurora 15s ease-in-out infinite',
        'mesh-float': 'mesh-float 20s ease infinite',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'mesh-gradient': `
          radial-gradient(at 27% 37%, hsla(215, 98%, 61%, 0.15) 0px, transparent 50%),
          radial-gradient(at 97% 21%, hsla(187, 97%, 50%, 0.15) 0px, transparent 50%),
          radial-gradient(at 52% 99%, hsla(240, 95%, 70%, 0.15) 0px, transparent 50%),
          radial-gradient(at 10% 29%, hsla(195, 100%, 55%, 0.15) 0px, transparent 50%),
          radial-gradient(at 97% 96%, hsla(220, 99%, 66%, 0.15) 0px, transparent 50%),
          radial-gradient(at 33% 50%, hsla(185, 95%, 62%, 0.15) 0px, transparent 50%),
          radial-gradient(at 79% 53%, hsla(210, 94%, 58%, 0.15) 0px, transparent 50%)
        `,
      },
      boxShadow: {
        'glow-sm': '0 0 10px rgba(59, 130, 246, 0.3)',
        'glow': '0 0 20px rgba(59, 130, 246, 0.4)',
        'glow-lg': '0 0 40px rgba(59, 130, 246, 0.6)',
        'glow-cyan': '0 0 20px rgba(6, 182, 212, 0.4)',
        'glow-purple': '0 0 20px rgba(168, 85, 247, 0.4)',
      },
    },
  },
  plugins: [],
};
