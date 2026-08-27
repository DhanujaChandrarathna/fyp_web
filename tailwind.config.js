/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#17191b',
        body: '#2b2f33',
        soft: '#4a4f54',
        muted: '#5b6167',
        accent: '#0f5c68',
        'accent-wash': '#eef4f5',
        surface: '#fbfbf9',
        line: '#d2d2cb',
        'line-inner': '#e4e4de',
        'line-plot': '#cfcfc9',
        'line-strong': '#b9b9b1',
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'Helvetica', 'Arial', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'Consolas', 'monospace'],
      },
      fontSize: {
        // projector-legible scale
        micro: ['13px', '1.4'],
        meta: ['14px', '1.45'],
        label: ['15px', '1.45'],
        base: ['18px', '1.55'],
        lead: ['21px', '1.6'],
      },
      letterSpacing: {
        caps: '0.12em',
        capsWide: '0.14em',
      },
      maxWidth: {
        shell: '1360px',
      },
    },
  },
  plugins: [],
}
