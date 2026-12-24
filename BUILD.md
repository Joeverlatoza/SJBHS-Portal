# Building the stylesheet

The portal's utility styles ship precompiled in `tailwind.css`, so the browser does not download and run the Tailwind
runtime on every visit. Rebuild it whenever you add or change Tailwind classes in `index.html`, `bg-pack.js` or `help-pack.js`:

    npx tailwindcss@3.4.17 -c tailwind.config.js -i input.css -o tailwind.css --minify

Then bump the `?v=` number on the `<link rel="stylesheet" href="tailwind.css?v=1">` tag in `index.html` and the
`./tailwind.css?v=` entry plus the cache name in `sw.js`, so phones pick up the new file.

`tailwind.config.js` holds the school palette ("indigo" and "teal" are the maroon scale, "slate" is the warm neutral).

Phones forced into "desktop site" mode rescale the layout breakpoints at runtime (`window.__fitK`), which a fixed
stylesheet cannot follow. Only in that case does the page load the Tailwind runtime builder instead (see the loader
script just before `</head>`).

## Files

`index.html` is the page, `app.js` is the main program, `cn-audio.js` holds the spoken counselling audio (loaded after the page), and `assets/` holds the pictures.
After editing `app.js` or `cn-audio.js`, change its `?v=` in `index.html` (or in `app.js` for the audio) and in `sw.js`, and raise the cache name in `sw.js`.
