/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Islamic-inspired color palette
        islamic: {
          primary: '#1B4B66',    // Deep blue - trust and wisdom
          secondary: '#D4AF37',  // Gold - nobility and heritage
          accent: '#8B4513',     // Saddle brown - earthiness
          sage: '#9CAF88',       // Sage green - peace and nature
          pearl: '#F8F6F0',     // Pearl white - purity
          charcoal: '#2C3E50',   // Charcoal - depth and stability
        },
        faddl: {
          50: '#F0F8FF',   // Alice blue - very light
          100: '#E6F3FF',  // Light blue
          200: '#CCE7FF',  // Lighter blue
          300: '#99CFFF',  // Light blue
          400: '#66B7FF',  // Medium light blue
          500: '#1B4B66',  // Primary blue
          600: '#184059',  // Darker blue
          700: '#15354D',  // Dark blue
          800: '#122A40',  // Very dark blue
          900: '#0F1F33',  // Deepest blue
        },
        gold: {
          50: '#FFFEF7',
          100: '#FFFCEB',
          200: '#FFF8D6',
          300: '#FFEFAD',
          400: '#FFE066',
          500: '#D4AF37',  // Primary gold
          600: '#B8941F',
          700: '#9C7916',
          800: '#805E0E',
          900: '#64430A',
        }
      },
      fontFamily: {
        // Islamic-appropriate typography
        'arabic': ['Amiri', 'serif'],
        'quran': ['Scheherazade', 'serif'],
        'body': ['Inter', 'sans-serif'],
        'heading': ['Poppins', 'sans-serif'],
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
      },
      boxShadow: {
        'islamic': '0 4px 20px 0 rgba(27, 75, 102, 0.1)',
        'soft': '0 2px 10px 0 rgba(0, 0, 0, 0.05)',
        'medium': '0 4px 20px 0 rgba(0, 0, 0, 0.1)',
        'strong': '0 8px 30px 0 rgba(0, 0, 0, 0.15)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-in': 'slideIn 0.3s ease-out',
        'bounce-gentle': 'bounceGentle 1s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        bounceGentle: {
          '0%, 20%, 50%, 80%, 100%': {
            transform: 'translateY(0)',
          },
          '40%': {
            transform: 'translateY(-5px)',
          },
          '60%': {
            transform: 'translateY(-3px)',
          },
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
}