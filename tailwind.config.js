/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Brand surfaces
        canvas: {
          light: '#FAF6F0',
          dark: '#1C1917',
        },
        surface: {
          light: '#FFFFFF',
          dark: '#292524',
        },
        ink: {
          DEFAULT: '#262220', // charcoal headings (light mode)
          muted: '#57534E',
          soft: '#79716B',
          inverse: '#F5F1EB', // pale text on dark
        },
        // Primary action — burnt orange
        brand: {
          50: '#FFF3EB',
          100: '#FFE2D1',
          200: '#FFC4A3',
          300: '#FCA57A',
          400: '#FB923C', // primary button (dark mode)
          500: '#EA6A28',
          600: '#C2410C', // primary button (light mode)
          700: '#A93B0E',
          800: '#7C2D0B',
          900: '#5C2308',
        },
        // Accent — burnt orange tint, used sparingly
        lime: {
          50: '#FFF3EB',
          100: '#FFE2D1',
          200: '#FFC4A3',
          300: '#FB923C', // accent
          400: '#EA6A28',
          500: '#C2410C',
          600: '#A93B0E',
          700: '#7C2D0B',
          800: '#5C2308',
          900: '#431A06',
        },
      },
      maxWidth: {
        shell: '1180px',
      },
      borderRadius: {
        card: '20px',
        control: '12px',
      },
    },
  },
  plugins: [],
};
