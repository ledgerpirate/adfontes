// Downloads each essay's hero image once and stores our own copy in the repo.
// For every essay whose hero has a `src` URL but no `file`, it saves
//   src/content/essays/img/<essay-id>.<ext>
// and adds `file: ./img/<essay-id>.<ext>` to the essay's frontmatter.
// Astro then builds responsive WebP sizes from that copy.
// Runs in GitHub Actions (.github/workflows/fetch-images.yml) — the build machine can reach image hosts.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const DIR = 'src/content/essays';
const IMG = join(DIR, 'img');
const MAX_WIDTH = 2560; // largest size the site serves
const UA = 'AdFontesImageFetcher/1.0 (https://github.com/ledgerpirate/adfontes)';

mkdirSync(IMG, { recursive: true });
let changed = 0;

for (const f of readdirSync(DIR).filter((x) => x.endsWith('.md'))) {
  const id = f.replace(/\.md$/, '');
  const path = join(DIR, f);
  const text = readFileSync(path, 'utf8');
  const fm = text.split('\n---\n')[0];
  if (/^\s+file:\s/m.test(fm)) continue; // already self-hosted
  const m = fm.match(/^(\s+)src:\s*"?([^"\n]+)"?\s*$/m);
  if (!m) continue;
  let url = m[2];
  if (url.includes('Special:FilePath')) url = url.replace(/width=\d+/, `width=${MAX_WIDTH}`);

  const res = await fetch(url, { headers: { 'User-Agent': UA }, redirect: 'follow' });
  if (!res.ok) { console.error(`✗ ${id}: HTTP ${res.status}`); process.exitCode = 1; continue; }
  const type = res.headers.get('content-type') || '';
  const ext = type.includes('png') ? 'png' : type.includes('webp') ? 'webp' : 'jpg';
  const buf = Buffer.from(await res.arrayBuffer());
  const out = join(IMG, `${id}.${ext}`);
  writeFileSync(out, buf);

  const line = `${m[0]}\n${m[1]}file: ./img/${id}.${ext}`;
  writeFileSync(path, text.replace(m[0], line));
  console.log(`✓ ${id}: ${(buf.length / 1024).toFixed(0)} KB → ${out}`);
  changed++;
  await new Promise((r) => setTimeout(r, 1500)); // be polite to the host
}
console.log(`${changed} image(s) fetched.`);
