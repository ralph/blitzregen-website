# Blitzregen – Website

Website von Blitzregen, dem Regenradar für Deutschland: https://www.blitzregen.de

- Astro 7, statisch, Tailwind CSS 4 (über das Vite-Plugin), eigene Stile und Farben in `src/styles/global.css`.
  Die Schriften Bricolage Grotesque und Inter liegen unter `public/assets/fonts` (OFL).
- Animationen: GSAP 3 mit ScrollTrigger in `src/scripts/motion.ts`. Jedes Element steht im HTML schon im
  Endzustand; mit „Bewegung reduzieren“ spielt nichts ab, und die Seite ist auch ohne JavaScript vollständig.
- Der Umriss von Deutschland (`src/data/germany.ts`) stammt aus Natural Earth (gemeinfrei).
- `.github/workflows/website.yml` baut jeden PR. Ein Push auf `main` veröffentlicht `dist/` über den Branch
  `gh-pages`, den GitHub Pages ausliefert.

```bash
npm install
npm run dev     # http://localhost:8997
npm run build   # dist/
```
