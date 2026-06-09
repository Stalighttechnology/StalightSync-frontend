/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        card: {
          DEFAULT: 'var(--card)',
          foreground: 'var(--card-foreground)',
        },
        popover: {
          DEFAULT: 'var(--popover)',
          foreground: 'var(--popover-foreground)',
        },
        primary: {
          DEFAULT: 'var(--primary)',
          foreground: 'var(--primary-foreground)',
        },
        secondary: {
          DEFAULT: 'var(--secondary)',
          foreground: 'var(--secondary-foreground)',
        },
        muted: {
          DEFAULT: 'var(--muted)',
          foreground: 'var(--muted-foreground)',
        },
        accent: {
          DEFAULT: 'var(--accent)',
          foreground: 'var(--accent-foreground)',
        },
        destructive: {
          DEFAULT: 'var(--destructive)',
          foreground: 'var(--destructive-foreground)',
        },
        border: 'var(--border)',
        input: 'var(--input)',
        ring: 'var(--ring)',
        sidebar: {
          DEFAULT: 'var(--sidebar)',
          foreground: 'var(--sidebar-foreground)',
          primary: 'var(--sidebar-primary)',
          'primary-foreground': 'var(--sidebar-primary-foreground)',
          accent: 'var(--sidebar-accent)',
          'accent-foreground': 'var(--sidebar-accent-foreground)',
          border: 'var(--sidebar-border)',
          ring: 'var(--sidebar-ring)',
        },
        green: 'var(--color-green)',
        gray: 'var(--color-gray)',
        dark: 'var(--color-dark)',
        brand: {
          primary:     'var(--brand-primary)',
          hover:       'var(--brand-primary-hover)',
          dark:        'var(--brand-primary-dark)',
          pink:        'var(--brand-gradient-end)',
          blue:        'var(--brand-action-blue)',
          success:     'var(--brand-success)',
          danger:      'var(--brand-danger)',
          payment:     'var(--brand-payment)',
        },
      },
      fontFamily: {
        sans: [
          'Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont',
          '"Segoe UI"', 'Roboto', '"Helvetica Neue"', 'Arial', 'sans-serif',
        ],
        brand: ['Montserrat', 'sans-serif'],
      },
      fontSize: {
        md:   ['1rem', { lineHeight: '1.6', letterSpacing: '-0.011em' }],
        xs:   ['0.75rem',   { lineHeight: '1.5',  letterSpacing: '0em' }],
        sm:   ['0.8125rem', { lineHeight: '1.55', letterSpacing: '-0.006em' }],
        base: ['0.9375rem', { lineHeight: '1.6',  letterSpacing: '-0.011em' }],
        lg:   ['1.0625rem', { lineHeight: '1.55', letterSpacing: '-0.014em' }],
        xl:   ['1.1875rem', { lineHeight: '1.45', letterSpacing: '-0.017em' }],
        '2xl':['1.375rem',  { lineHeight: '1.35', letterSpacing: '-0.021em' }],
        '3xl':['1.625rem',  { lineHeight: '1.25', letterSpacing: '-0.025em' }],
        '4xl':['1.875rem',  { lineHeight: '1.15', letterSpacing: '-0.03em'  }],
        '5xl':['2.25rem',   { lineHeight: '1.1',  letterSpacing: '-0.035em' }],
      },
      borderRadius: {
        '4xl': '2rem',
      },
      gridTemplateColumns: {
        53: 'repeat(53, minmax(0, 1fr))',
      },
    },
  },
  plugins: [],
}
