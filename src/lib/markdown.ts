// Markdown copies of posts and pages for AI agents: the source text, made shorter, listed in
// /llms.txt and behind the "Share" menu on posts.
import type { CollectionEntry } from 'astro:content';
import { TOOLS } from '../plugins/rehype-r-packages.mjs';
import { isoDate } from './content';

/** Pages from content/pages/ that get a copy, by id. */
export const MARKDOWN_PAGES = ['cv', 'research'];

/** {R}, {uv}, {Docker}, … */
const TOOL = new RegExp(`\\{(${Object.keys(TOOLS).join('|')})\\}`, 'g');

const FENCE = /^(```[^]*?^```[^\n]*$)/m;

const attr = (tag: string, name: string) =>
  tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1] ?? '';

/** Drop what costs tokens but tells an agent nothing: comments, HTML, table padding, and the
 * help page behind every function name. */
const slim = (text: string) =>
  text
    .replace(/^[ \t]*<!--[^]*?-->[ \t]*\n?/gm, '')
    .replace(
      /<img\b[^>]*>/g,
      (tag) => `![${attr(tag, 'alt') || attr(tag, 'data-fig-alt')}](${attr(tag, 'src')})`,
    )
    .replace(/<\/?(figure|figcaption|section)\b[^>]*>/g, '')
    .replace(/!\[\]\([^)]*src\/assets\/[^)]*\) ?/g, '') // the site's own decoration: hexes, logos
    .replace(/<span class="chain-hex">[^<]*<\/span>/g, '')
    .replace(/<span class="pkg">([^<]*)<\/span>/g, '$1')
    // the drawn steps of a workflow (.steps): keep only the captions
    .replace(/<svg\b[^]*?<\/svg>/g, '')
    .replace(
      /<div class="step"><p><strong>([^<]*)<\/strong><span>([^<]*)<\/span><\/p><\/div>/g,
      '- **$1**: $2',
    )
    .replace(/<span class="swatch"[^>]*><\/span> ?/g, '') // the name and hex code follow it
    .replace(/<span class="num">([^<]*)<\/span>/g, '$1')
    .replace(
      /(<a\b[^>]*>)([^]*?)<\/a>/g,
      (_, tag, label) => `[${label.trim()}](${attr(tag, 'href')})`,
    )
    .replace(/\[(`[^`\n]+\([^`\n]*\)`)\]\([^)\s]+\)/g, '$1')
    .replace(TOOL, '$1') // only an icon on the page
    .replace(/^\|.*$/gm, (row) => row.replace(/ {2,}/g, ' ').replace(/-{4,}/g, '---'));

/** Slim the text and make links absolute, leaving code blocks alone. */
function cleanBody(body: string, page: URL) {
  const absolute = (url: string) =>
    /^[a-z][a-z\d+.-]*:/i.test(url) ? url : new URL(url, page).href;
  return body
    .split(FENCE)
    .map((part, i) =>
      i % 2
        ? part
        : slim(part)
            .replace(/(\]\()([^)\s]+)/g, (_, open, url) => open + absolute(url))
            .replace(/\b(src|href)="([^"]+)"/g, (_, name, url) => `${name}="${absolute(url)}"`)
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
