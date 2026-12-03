# AdFontes

Magazine of essays, each built on one book. Astro (static) + Cloudflare Workers + GitHub.

## Commands
- `npm run dev` — local dev
- `npm run build` — runs `scripts/og.mjs` (share cards → public/og/) then `astro build`; must pass before every commit
- Deploy: push to `main`; Cloudflare Workers Builds runs `npm run build` + `npx wrangler deploy`.

## Layout
- `src/consts.ts` — site name, tagline, topics (with glyphs), `launched` flag (noindex until true), newsletter endpoint
- `src/content/essays/*.md` — essays (frontmatter: title, dek, writer, book, topic, issue, pubDate, hero{src,alt,credit,licence,position}, order)
- `src/content/books/*.md` — books (catalogue data, cover colour, quotes from the book)
- `src/data/issues.json`, `src/data/writers.json`
- `src/styles/global.css` — all design tokens + components (one file)
- `src/pages/` — home, essays/[id], books/, books/[id], topics/[topic], issues/, issues/[id], writers/[id], archive, about, colophon, newsletter, search (+search.json), rss.xml, 404, kit (noindex)

## Images
- Essay hero: frontmatter `hero.src` = original URL; `hero.file` = our copy in `src/content/essays/img/`.
- `.github/workflows/fetch-images.yml` runs `scripts/fetch-images.mjs` whenever essays change: it downloads any hero without `file`, adds `file:` and commits. Astro then builds WebP sizes (`imageService: 'compile'`).
- All essay images render through `src/components/Hero.astro`.

## Rules
- Pages stay pre-rendered (`output: 'static'`).
- One accent colour (rubric red #9B1C1C). Square corners, no shadows.
- Every image has credit + licence. Every book quote names the edition (Source card).
- Each story appears once per page.
- Never a fake form: newsletter form only renders when `SITE.newsletterAction` is set.
- Sample content is marked `sample: true` — remove before launch.
- When the custom domain is set: update `site` in astro.config.mjs, the Sitemap line in public/robots.txt, and set `launched: true`.
