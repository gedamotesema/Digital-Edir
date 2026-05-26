/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: 'var(--primary)',
          light: 'var(--primary-light)',
          soft: 'var(--primary-soft)',
        },
        'text-main': 'var(--text-main)',
        'text-muted': 'var(--text-muted)',
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        'surface-border': 'var(--surface-border)',
        error: 'var(--error)',
        success: 'var(--success)',
        white: 'var(--white)',
      },
      fontFamily: {
        headline: ['Fraunces', 'Georgia', 'serif'],
        body: ['DM Sans', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        sm: 'var(--shadow-sm)',
        md: 'var(--shadow-md)',
        lg: 'var(--shadow-lg)',
        card: 'var(--shadow-card)',
        'inner-soft': 'var(--shadow-inner)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      backgroundImage: {
        'mesh': 'var(--bg-mesh)',
        'hero-card': 'var(--hero-card-gradient)',
      },
    },
  },
  plugins: [],
};
