// Index of the site for AI agents (https://llmstxt.org).
import type { APIContext } from 'astro';
import { getCollection, getEntry } from 'astro:content';
import { SITE } from '../consts';
import { getProjects, getWriting } from '../lib/content';
import { MARKDOWN_PAGES } from '../lib/markdown';

export async function GET({ site }: APIContext) {
  const link = (title: string, path: string, note?: string) =>
    `- [${title}](${new URL(path, site).href})${note ? `: ${note}` : ''}`;

  const home = await getEntry('pages', 'home');
  const pages = await getCollection('pages', ({ id }) => MARKDOWN_PAGES.includes(id));
  const posts = await getWriting();
  const projects = await getProjects();

  const text = [
    `# ${SITE.title}`,
    `> ${home?.data.description ?? SITE.description}`,
    '## Pages',
    pages.map((p) => link(p.data.title, `/${p.id}.md`, p.data.description)).join('\n'),
    '## Writing',
    posts.map((p) => link(p.data.title, `/writing/${p.id}.md`, p.data.description)).join('\n'),
    '## Projects',
    projects
      .map(({ id, data }) =>
        link(
          data.title,
          `/projects/${id}/`,
          data.summary.startsWith('TODO') ? undefined : data.summary,
        ),
      )
      .join('\n'),
  ].join('\n\n');
  return new Response(`${text}\n`, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
