import type { APIContext } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';
import { MARKDOWN_PAGES, markdownCopy } from '../lib/markdown';

export async function getStaticPaths() {
  const pages = await getCollection('pages', ({ id }) => MARKDOWN_PAGES.includes(id));
  return pages.map((page) => ({ params: { page: page.id }, props: { page } }));
}

export const GET = ({ props, site }: APIContext<{ page: CollectionEntry<'pages'> }>) =>
  markdownCopy(props.page, `/${props.page.id}/`, site!);
