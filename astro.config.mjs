// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import sitemap from '@astrojs/sitemap';

// Update `site` (and public/robots.txt) when the custom domain is connected.
export default defineConfig({
  site: 'https://adfontes.9xgrowth.workers.dev',
  output: 'static',
  trailingSlash: 'ignore',
  // 'compile' = images are resized and converted to WebP at build time.
  adapter: cloudflare({ imageService: 'compile' }),
  integrations: [
    sitemap({ filter: (page) => !page.includes('/kit/') && !page.includes('/search') }),
  ],
});
