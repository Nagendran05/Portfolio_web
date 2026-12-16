# Nagendran P portfolio (Astro)

A six-page portfolio (Home, About, Skills, Experience, Projects, Contact) in black, white and gold, with a light and dark mode toggle, an opening name animation and smooth page transitions.

## Run it
```bash
npm install
npm run dev      # local preview at http://localhost:4321
npm run build    # static site in dist/
```

## Where things are
- `src/pages/` one file per page (`index.astro` is Home)
- `src/layouts/Layout.astro` shared head, name intro, navigation and footer
- `src/styles/global.css` all styles, colours are the variables at the top
- `src/scripts/site.ts` intro timing, light/dark mode, mobile menu, project filters, copy buttons

The intro plays once per browser visit. Page changes use Astro's ClientRouter, so the theme and intro state carry across pages.

## Host it on GitHub Pages
Follow Astro's "Deploy to GitHub Pages" guide. If the site will live at `https://<user>.github.io/<repo>/`, set `site` and `base` in `astro.config.mjs` first. All links already respect `base`.
