import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

export type Essay = CollectionEntry<'essays'>;
export type Book = CollectionEntry<'books'>;

export async function allEssays(): Promise<Essay[]> {
  const list = await getCollection('essays', ({ data }) => !data.draft);
  return list.sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime() || a.data.order - b.data.order);
}

export async function allBooks(): Promise<Book[]> {
  const key = (t: string) => t.replace(/^(the|a|an)\s+/i, '');
  return (await getCollection('books')).sort((a, b) => key(a.data.title).localeCompare(key(b.data.title)));
}

/** Essay with its book, writer and issue resolved. */
export async function full(e: Essay) {
  const [book, writer, issue] = await Promise.all([
    getEntry(e.data.book),
    getEntry(e.data.writer),
    getEntry(e.data.issue),
  ]);
  return { essay: e, book: book!, writer: writer!, issue: issue! };
}
export type Full = Awaited<ReturnType<typeof full>>;

export async function allFull(): Promise<Full[]> {
  return Promise.all((await allEssays()).map(full));
}

export function readingTime(body = ''): number {
  const words = body.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 230));
}

export function fmtDate(d: Date): string {
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export function issueLabel(n: number): string {
  return `Issue ${String(n).padStart(2, '0')}`;
}

/** Wikimedia FilePath URLs accept ?width= — ask for the size a slot needs. */
export function sized(src: string, width: number): string {
  if (src.includes('Special:FilePath')) return src.replace(/width=\d+/, `width=${width}`);
  return src;
}

/** Topics that have at least one published essay — empty topics are never shown. */
export async function liveTopics(): Promise<Set<string>> {
  return new Set((await allEssays()).map((e) => e.data.topic));
}
