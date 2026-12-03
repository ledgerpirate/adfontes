import rss from '@astrojs/rss';
import { SITE } from '../consts';
import { allFull } from '../lib/content';
export async function GET(context) {
  const items = await allFull();
  return rss({
    title: SITE.name,
    description: SITE.description,
    site: context.site,
    items: items.map((i) => ({
      title: i.essay.data.title,
      description: i.essay.data.dek,
      pubDate: i.essay.data.pubDate,
      link: `/essays/${i.essay.id}/`,
    })),
  });
}
