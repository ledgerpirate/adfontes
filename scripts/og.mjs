// Pre-build step: renders branded share cards (1200×630 PNG) into public/og/.
//   public/og/default.png, public/og/essays/<id>.png, public/og/books/<id>.png
// Runs in Node before `astro build` (see package.json "build").
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import matter from 'gray-matter';
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const req = createRequire(import.meta.url);
const font = (pkg, file) => readFileSync(req.resolve(`${pkg}/files/${file}`));
const FONTS = [
  { name: 'Anton', data: font('@fontsource/anton', 'anton-latin-400-normal.woff'), weight: 400, style: 'normal' },
  { name: 'Newsreader', data: font('@fontsource/newsreader', 'newsreader-latin-500-normal.woff'), weight: 500, style: 'normal' },
  { name: 'Newsreader', data: font('@fontsource/newsreader', 'newsreader-latin-400-italic.woff'), weight: 400, style: 'italic' },
  { name: 'Hanken', data: font('@fontsource/hanken-grotesk', 'hanken-grotesk-latin-600-normal.woff'), weight: 600, style: 'normal' },
];
const C = { paper: '#F5F0E7', ink: '#161412', muted: '#6B655C', rubric: '#9B1C1C' };

// Site data
const consts = readFileSync('src/consts.ts', 'utf8');
const TOPICS = Object.fromEntries([...consts.matchAll(/(\w+): \{ name: '([^']+)'/g)].map((m) => [m[1], m[2]]));
const description = consts.match(/description:\s*\n?\s*'([^']+)'/)?.[1] ?? '';
const read = (dir) => readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => ({ id: f.replace(/\.md$/, ''), ...matter(readFileSync(join(dir, f), 'utf8')).data }));
const books = Object.fromEntries(read('src/content/books').map((b) => [b.id, b]));
const essays = read('src/content/essays').filter((e) => !e.draft);
const issues = Object.fromEntries(JSON.parse(readFileSync('src/data/issues.json', 'utf8')).map((i) => [i.id, i]));
const issueLabel = (n) => `Issue ${String(n).padStart(2, '0')}`;

const h = (type, style, ...children) => ({ type, props: { style: { display: 'flex', ...style }, children: children.filter(Boolean) } });

function cover(b) {
  const titleSize = b.title.length > 22 ? 27 : b.title.length > 12 ? 32 : 38;
  const ink = b.ink ?? C.paper;
  return h('div', { width: 264, height: 396, boxSizing: 'border-box', background: b.colour, color: ink, flexDirection: 'column', justifyContent: 'space-between', padding: '26px 24px 22px', boxShadow: 'inset 8px 0 0 rgba(0,0,0,.18)', flexShrink: 0 },
    h('div', { fontFamily: 'Hanken', fontSize: 15, letterSpacing: 2, textTransform: 'uppercase' }, b.author),
    h('div', { flexDirection: 'column' },
      h('div', { width: 80, height: 3, background: ink, opacity: 0.7, marginBottom: 18 }),
      h('div', { fontFamily: 'Newsreader', fontWeight: 500, fontSize: titleSize, lineHeight: 1.05 }, b.title)),
    h('div', { fontFamily: 'Anton', fontSize: 18, letterSpacing: 3, opacity: 0.75 }, 'ADFONTES'));
}

async function render({ kicker, title, sub, book }) {
  const len = title.length;
  const size = book ? (len > 70 ? 54 : len > 45 ? 62 : 72) : len > 110 ? 50 : len > 50 ? 62 : 82;
  const tree = h('div', { width: 1200, height: 630, boxSizing: 'border-box', background: C.paper, color: C.ink, padding: '52px 64px 48px', flexDirection: 'column' },
    h('div', { justifyContent: 'space-between', alignItems: 'flex-end', paddingBottom: 14, borderBottom: `6px solid ${C.ink}` },
      h('div', { fontFamily: 'Anton', fontSize: 40, letterSpacing: 1.5, lineHeight: 1 }, 'ADFONTES'),
      h('div', { fontFamily: 'Hanken', fontSize: 18, letterSpacing: 2.4, textTransform: 'uppercase', color: C.muted }, kicker)),
    h('div', { flex: 1, alignItems: 'center', justifyContent: 'space-between', gap: 56, paddingTop: 30 },
      h('div', { flexDirection: 'column', flex: 1, justifyContent: 'center' },
        h('div', { fontFamily: 'Newsreader', fontWeight: 500, fontSize: size, lineHeight: 1.06, letterSpacing: -1 }, title),
        sub ? h('div', { fontFamily: 'Newsreader', fontStyle: 'italic', fontSize: 30, color: C.muted, marginTop: 24 }, sub) : null,
        h('div', { alignItems: 'center', gap: 14, marginTop: 36 },
          h('div', { width: 46, height: 46, borderRadius: 23, background: C.rubric, color: C.paper, alignItems: 'center', justifyContent: 'center', fontFamily: 'Anton', fontSize: 18 }, 'AF'),
          h('div', { fontFamily: 'Newsreader', fontStyle: 'italic', fontSize: 24 }, 'Back to the sources.'))),
      book ? cover(book) : null));
  const svg = await satori(tree, { width: 1200, height: 630, fonts: FONTS });
  return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
}

const out = (p, png) => { mkdirSync(join('public/og', p, '..'), { recursive: true }); writeFileSync(join('public/og', p), png); };

out('default.png', await render({ kicker: 'Essays from the books that matter', title: description }));
for (const e of essays) {
  const b = books[e.book], i = issues[e.issue];
  out(`essays/${e.id}.png`, await render({ kicker: `${issueLabel(i.number)} · ${TOPICS[e.topic]}`, title: e.title, sub: `On ${b.title}, ${b.author}`, book: b }));
}
for (const b of Object.values(books)) {
  out(`books/${b.id}.png`, await render({ kicker: `The Bookshelf · ${TOPICS[b.topic]}`, title: b.title, sub: `${b.author}${b.translator ? `, tr. ${b.translator}` : ''}`, book: b }));
}
console.log(`share cards: ${1 + essays.length + Object.keys(books).length} written to public/og/`);
