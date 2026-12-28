import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// Set these when the final address is known, for example:
//   SITE_URL=https://example.org BASE_PATH=/ npm run build
// Without SITE_URL the pages ask search engines not to list them.
export default defineConfig({
  site: process.env.SITE_URL || undefined,
  base: process.env.BASE_PATH || '/',
  // The sitemap lists only pages of this site, never another subdomain. It needs SITE_URL.
  integrations: process.env.SITE_URL ? [sitemap({ filter: (page) => new URL(page).origin === new URL(process.env.SITE_URL).origin })] : [],
  devToolbar: { enabled: false },
  vite: { plugins: [tailwindcss()] },
});
