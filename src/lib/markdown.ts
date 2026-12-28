// Markdown copies of posts and pages for AI agents: the source text, listed in /llms.txt.
import type { CollectionEntry } from 'astro:content';
import { isoDate } from './content';

/** Pages from content/pages/ that get a copy, by id. */
export const MARKDOWN_PAGES = ['cv', 'research'];

const FENCE = /^(```[^]*?^```[^\n]*$)/m;

/** Make links absolute and drop HTML comments, leaving code blocks alone. */
function cleanBody(body: string, page: URL) {
  const absolute = (url: string) =>
    /^[a-z][a-z\d+.-]*:/i.test(url) ? url : new URL(url, page).href;
  return body
    .split(FENCE)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/^[ \t]*<!--[^]*?-->[ \t]*\n?/gm, '')
            .replace(/(\]\()([^)\s]+)/g, (_, open, url) => open + absolute(url))
            .replace(/\b(src|href)="([^"]+)"/g, (_, attr, url) => `${attr}="${absolute(url)}"`)
            .replace(/\n{3,}/g, '\n\n'),
    )
    .join('')
    .trim();
}

/** Response for one entry; `path` is the HTML page it belongs to. */
export function markdownCopy(
  entry: CollectionEntry<'writing'> | CollectionEntry<'pages'>,
  path: string,
  site: URL,
) {
  const page = new URL(path, site);
  const { title, description, date } = entry.data;
  const head = [
    `# ${title}`,
    description && `> ${description}`,
    `Source: ${page.href}${date ? `, published ${isoDate(date)}` : ''}`,
  ].filter(Boolean);
  return new Response(`${head.join('\n\n')}\n\n${cleanBody(entry.body ?? '', page)}\n`, {
    headers: { 'content-type': 'text/markdown; charset=utf-8' },
  });
}
