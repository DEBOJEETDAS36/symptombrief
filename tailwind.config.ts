import type { Config } from 'tailwindcss'
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: { extend: {
    colors: { paper: '#F5F7F4', ink: '#13221E', brand: '#0E5C4A', brandsoft: '#DCEBE5', line: '#D5DBD5', muted: '#5B6B65', amber: '#B7791F' },
    fontFamily: { serif: ['var(--font-serif)', 'Georgia', 'serif'], sans: ['var(--font-sans)', 'system-ui', 'sans-serif'] }
  } },
  plugins: []
}
export default config
