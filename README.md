# NetfliXy — Minimal Netflix Clone (Vanilla JS)

This is a tiny static demo of a Netflix-like UI built with vanilla JavaScript. It includes simple hash-based pagination routes like `#/page/1`, `#/page/2`, etc.

Files created:

- `index.html` — app shell
- `src/styles.css` — basic styling
- `src/app.js` — router, pagination, rendering
- `src/data/movies.json` — sample movie data

New features:

- Hero banner on the home route (`#/`)
- Horizontal scrolling rows (Trending, Top Picks, Recommended)
- Clickable posters that open a detail modal via route `#/movie/:id`
- Search box that navigates to `#/search/:term`
- Improved styling and expanded sample data (genre, description)

How to run locally (simple):

1. Start a static server in the project folder. For example, with Python 3:

```bash
# from /Users/neil/Desktop/netflix\ clone
python3 -m http.server 8000
```

2. Open http://localhost:8000 in your browser. Click the "Home" link or use routes like `#/page/2`.

Routes available:

- `#/` — Home (hero + rows)
- `#/page/:n` — Paginated grid view
- `#/movie/:id` — Movie detail modal (back closes it)
- `#/search/:term` — Search results

Notes:
- The app uses hash routes and client-side pagination.
- Poster images use https://picsum.photos placeholders.

Next steps you might want:
- Add search, filters, or movie detail pages
- Replace sample data with an API
- Add animations and better responsive styling

Image attribution:

- "Bahubali With Prabhas.jpg" by Sabu Cyril, licensed under CC BY-SA 4.0. Source: https://commons.wikimedia.org/wiki/File:Bahubali_With_Prabhas.jpg

When reusing this file outside Wikimedia Commons follow the license terms (attribution and share-alike).
