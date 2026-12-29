// Links to other sites open in a new tab; links within this site stay in the same tab.
// Adds target="_blank" and rel="noopener noreferrer" (keeping any existing rel, e.g. "me").
// mailto:, tel:, #anchors and relative/absolute-path links are left untouched.
// Links in running text also get a class for a small sign (src/styles/prose.css): "outlink" (↗) to other
// sites, "postlink" (°) from one post to another. Links to a GitHub repo also get "github": its logo in
// front. Not links to a file or page inside a repo, where the logo would only distract.
// Not functions in code font, images, or written-out URLs and DOIs: those already look like what they are.
import { visit } from 'unist-util-visit';

const SITE_HOSTS = new Set(['kleinbutsignificant.com', 'www.kleinbutsignificant.com']);

export function isExternal(href) {
  if (typeof href !== 'string' || !/^https?:\/\//i.test(href)) return false;
  try {
    return !SITE_HOSTS.has(new URL(href).hostname);
  } catch {
    return false;
  }
}

const toString = (node) => node.value ?? (node.children ?? []).map(toString).join('');
const isText = (node) => {
  const text = toString(node).trim();
  const onlyCode = node.children.every((c) => c.tagName === 'code' || !toString(c).trim());
  return text !== '' && !onlyCode && !/^(https?:\/\/|www\.|doi:)/i.test(text);
};

/** From one post to another: ../other-post/, /writing/other-post/, or a wikilink. */
function isPostLink(href, file) {
  if (typeof href !== 'string' || href.startsWith('#')) return false;
  if (!file.path?.replaceAll('\\', '/').includes('/content/writing/')) return false;
  const url = URL.parse(href, 'https://www.kleinbutsignificant.com/writing/this-post/');
  return SITE_HOSTS.has(url?.hostname) && /^\/writing\/[^/.]+\/?$/.test(url.pathname);
}
const addClass = (node, name) => {
  node.properties.className = [].concat(node.properties.className ?? [], name);
};

export default function rehypeExternalLinks() {
  return (tree, file) => {
    visit(tree, 'element', (node) => {
      if (node.tagName !== 'a') return;
      if (isPostLink(node.properties?.href, file) && isText(node)) addClass(node, 'postlink');
      if (!isExternal(node.properties?.href)) return;
      const rel = new Set(
        []
          .concat(node.properties.rel ?? [])
          .flatMap((r) => String(r).split(/\s+/))
          .filter(Boolean),
      );
      rel.add('noopener');
      rel.add('noreferrer');
      node.properties.target = '_blank';
      node.properties.rel = [...rel];
      if (!isText(node)) return;
      addClass(node, 'outlink');
      if (/^https?:\/\/github\.com\/[^/?#]+\/[^/?#]+\/?$/.test(node.properties.href))
        addClass(node, 'github');
    });
  };
}
