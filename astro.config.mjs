import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// Set these when the final address is known, for example:
//   SITE_URL=https://example.org BASE_PATH=/ npm run build
// Without SITE_URL the pages ask search engines not to list them.
export default defineConfig({
  site: process.env.SITE_URL || undefined,
  base: process.env.BASE_PATH || '/',
  devToolbar: { enabled: false },
  vite: { plugins: [tailwindcss()] },
});
