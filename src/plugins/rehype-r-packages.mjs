// {readr} in text becomes a link to the package's website, with muted braces (src/r-packages.json: the pkgdown site,
// or CRAN for packages without one),
// after a mini hex if there is a sticker (src/assets/hex/<name>.webp).
// {R}, {Python}, {HTML}, and {PDF} become the word after its logo, without braces. Tools also get a link: {uv} as a package,
// {Docker} as a service, which looks like any other link (`service`).
// Code stays as it is; in headings and links the name is styled but not linked.
import fs from 'node:fs';
import path from 'node:path';
import { SKIP, visit } from 'unist-util-visit';

const HEXES = path.resolve('src/assets/hex');
/** Languages, file formats, and tools written as {R}, with their logo (scripts/stack-logos.mjs), 16 px high. */
export const TOOLS = {
  R: { logo: 'src/assets/stack/r.webp', width: 20, height: 16 },
  Python: { logo: 'src/assets/stack/python.webp', width: 16, height: 16 },
  HTML: { logo: 'src/assets/stack/html.webp', width: 14, height: 16 },
  PDF: { logo: 'src/assets/stack/pdf.webp', width: 15, height: 16 },
  uv: {
    logo: 'src/assets/stack/uv.webp',
    width: 16,
    height: 16,
    href: 'https://docs.astral.sh/uv/',
  },
  Quarto: {
    logo: 'src/assets/stack/quarto.webp',
    width: 16,
    height: 16,
    href: 'https://quarto.org',
  },
  Docker: {
    logo: 'src/assets/stack/docker.webp',
    width: 27,
    height: 16,
    href: 'https://www.docker.com',
    service: true,
  },
  Overleaf: {
    logo: 'src/assets/stack/overleaf.webp',
    width: 14,
    height: 16,
    href: 'https://www.overleaf.com',
    service: true,
  },
};
const WIDTH = 20; // px; Astro adds a 2x version

const el = (tagName, properties, children) => ({ type: 'element', tagName, properties, children });
const text = (value) => ({ type: 'text', value });
const brace = (value) => el('span', { className: ['brace'] }, [text(value)]);

/** An image that Astro resizes, like one written in the Markdown file itself. */
function icon(image, width, height, file) {
  if (!file.path || !file.data.astro || !fs.existsSync(image)) return [];
  const src = path.relative(path.dirname(file.path), image).split(path.sep).join('/');
  const images = (file.data.astro.localImagePaths ??= []);
  if (!images.includes(src)) images.push(src);
  return [el('img', { src, alt: '', width, height }, [])];
}
const hex = (name, file) =>
  icon(path.join(HEXES, `${name.toLowerCase()}.webp`), WIDTH, Math.round(WIDTH * 1.1547), file);

function render(value, linked, file, packages) {
  // Split on {name}: every second part is a name.
  const parts = value.split(/\{([A-Za-z][A-Za-z0-9.]*)\}/);
  return parts.flatMap((part, i) => {
    if (i % 2 === 0) return part ? [text(part)] : [];
    if (Object.hasOwn(TOOLS, part)) {
      const { logo, width, height, href, service } = TOOLS[part];
      const image = icon(path.resolve(logo), width, height, file);
      const name = linked && href ? el('a', { href }, [text(part)]) : text(part);
      return [
        el('span', { className: ['language', ...(service ? ['service'] : [])] }, [...image, name]),
      ];
    }
    const href = Object.hasOwn(packages, part) && packages[part];
    if (!href) return [text(`{${part}}`)];
    const name = linked ? el('a', { href }, [text(part)]) : text(part);
    return [
      el('span', { className: ['r-package'] }, [...hex(part, file), brace('{'), name, brace('}')]),
    ];
  });
}

/** @param {{ packages: Record<string, string> }} options Website by package name. */
export default function rehypeRPackages({ packages }) {
  return (tree, file) => {
    const walk = (root, linked) =>
      visit(root, (node, index, parent) => {
        if (node.type === 'element' && node !== root) {
          if (['code', 'pre', 'script', 'style'].includes(node.tagName)) return SKIP;
          if (linked && /^(a|h[1-6])$/.test(node.tagName)) {
            walk(node, false);
            return SKIP;
          }
        }
        if (node.type !== 'text' || !parent || !node.value.includes('{')) return;
        const nodes = render(node.value, linked, file, packages);
        parent.children.splice(index, 1, ...nodes);
        return [SKIP, index + nodes.length];
      });
    walk(tree, true);
  };
}
