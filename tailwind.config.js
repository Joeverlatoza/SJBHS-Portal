/* Build config for tailwind.css. Mirrors the palette the portal has always used:
   "indigo" and "teal" map to the school maroon, "slate" to a warm neutral. */
const maroon = { 50: '#fbf1f2', 100: '#f5dde0', 200: '#e9bcc2', 300: '#d78f99', 400: '#d9808c', 500: '#a8364a', 600: '#7b1e2b', 700: '#651824', 800: '#51131d', 900: '#3f0f17', 950: '#260910' };
const neutral = { 50: '#f8f6f5', 100: '#f1eeed', 200: '#e5e1df', 300: '#d0cac8', 400: '#9d9795', 500: '#6e6866', 600: '#524d4b', 700: '#3c3836', 800: '#272322', 900: '#1a1716', 950: '#110e0e' };
module.exports = {
  darkMode: 'class',
  content: ['./index.html', './app.js', './bg-pack.js', './help-pack.js'],
  theme: { extend: {
    fontFamily: { sans: ['Fira Sans', 'system-ui', '-apple-system', 'sans-serif'] },
    colors: { indigo: maroon, teal: maroon, slate: neutral },
    borderRadius: { lg: '6px', xl: '8px', '2xl': '10px' },
    boxShadow: { sm: '0 1px 2px rgba(0,0,0,.04)', DEFAULT: '0 1px 2px rgba(0,0,0,.06)', md: '0 2px 6px rgba(0,0,0,.06)', lg: '0 4px 14px rgba(0,0,0,.08)', xl: '0 8px 24px rgba(0,0,0,.10)', '2xl': '0 12px 32px rgba(0,0,0,.12)' }
  } }
};
