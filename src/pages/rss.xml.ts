import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE } from '../consts';
import { getWriting, isoDate } from '../lib/content';

export async function GET(context: APIContext) {
  const posts = await getWriting();
  return rss({
    title: SITE.title,
    description: SITE.description,
    site: context.site!,
    items: posts.map((p) => ({
      title: p.data.title,
      pubDate: new Date(isoDate(p.data.date)), // the day only, as on the page
      description: p.data.description,
      link: `/writing/${p.id}/`,
      categories: p.data.tags,
    })),
  });
}
