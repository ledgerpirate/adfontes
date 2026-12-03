import { allFull } from '../lib/content';
export async function GET() {
  const items = (await allFull()).map((i) => ({
    t: i.essay.data.title, d: i.essay.data.dek, b: i.book.data.title, a: i.book.data.author,
    u: `/essays/${i.essay.id}/`, k: i.essay.data.topic,
  }));
  return new Response(JSON.stringify(items), { headers: { 'content-type': 'application/json' } });
}
