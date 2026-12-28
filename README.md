# keke-huang-website

Keke Huang's personal site: a kaleidoscope-style portfolio. Visitors pick a facet
(Product Growth & Marketing, Finance & Risk, Strategy & Consulting, Analytics & Data Science) and get the experience
relevant to that path. A separate "Atelier" page is set aside for fashion design.

Plain HTML/CSS/JS. No build step, no dependencies.

## Structure

```
index.html              Landing page: one fixed kaleidoscope; scrolling turns it and changes what is inside
                        (lens only, four story passages, then the facets + the fashion half-lens)
marketing/ finance/     One folder per facet (thin HTML shells)
consulting/ data/
fashion/                Her Triplets, original fashion design in origami: every series as an overview card
fashion/series/         One series (?s=<slug>), its three looks with their origami
content/fashion.js      The Her Triplets series list  <- add a series here (images in assets/fashion/)
tools/frame_fashion.py  Frames a new look or origami image on the shared canvas (Pillow + numpy)
tools/trace_caption.py  Traces the handwritten cover caption into pen strokes (paths for index.html)
tools/colour_caption.py Colours each letter of "kaleidoscope" in the cover caption
assets/js/cover.js      Opening screen: the oil-pastel kaleidoscope (3D, drawn on a canvas), picking it up, and putting it back down as you scroll up from the bare lens
content/<facet>.js      All resume content for each facet  <- edit these
assets/js/facets.js     Name, contact links, companies & schools, landing story text (PROFILE.story), facet list, colours, live/soon status
assets/fonts/           keke-hand.woff2: my handwriting as a font, for the landing page
tools/build_hand_font.py  Builds it from tools/hand-alphabet.jpg (a photo of my alphabet)
assets/js/kaleidoscope.js  Canvas kaleidoscope renderer
assets/js/site.js       Shared header/footer/helpers
assets/js/facet-page.js Renders a facet page from its content file
assets/css/styles.css   All styles
```

## Taking a placeholder facet live

1. Fill in `content/<facet>.js` using the same fields as `content/marketing.js`
   (`headline`, `summary`, `stats`, `pillars`, `experience`, `education`, `skills`, `cta`).
2. In `assets/js/facets.js`, change that facet's `status` from `"soon"` to `"live"`.

Wrap words in `*asterisks*` in headlines to render them in the accent italic.
To add a résumé download button, put the PDF in `assets/resumes/` and set `resume`
in the facet's content file.

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Deploy (GitHub Pages)

Settings → Pages → Deploy from branch → `main` / root. All paths are relative,
so it also works under a `/<repo>/` subpath.

## Cache busting

CSS/JS links end in `?v=N` so browsers fetch fresh files after an update.
Bump the number in every HTML file when you change CSS or JS:

```bash
sed -i '' 's/?v=195"/?v=195"/g' index.html */index.html */*/index.html   # macOS (current: v=195)
```
