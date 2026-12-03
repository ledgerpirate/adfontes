// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import sitemap from '@astrojs/sitemap';

// Update `site` (and public/robots.txt) when the custom domain is connected.
export default defineConfig({
  site: 'https://adfontes.surajsawsakade01.workers.dev',
  output: 'static',
  trailingSlash: 'ignore',
  adapter: cloudflare({ imageService: 'passthrough' }),
  integrations: [
    sitemap({ filter: (page) => !page.includes('/kit/') && !page.includes('/search') }),
  ],
});
