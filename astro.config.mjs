// Blitzregen website. Static output; .github/workflows/website.yml builds it and publishes dist/ to the
// gh-pages branch. Pages are built as files (datenschutz.html), so the old links keep working.
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://www.blitzregen.de',
  build: { format: 'file' },
  devToolbar: { enabled: false },
  vite: { plugins: [tailwindcss()] },
});
