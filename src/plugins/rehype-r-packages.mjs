// {readr} in text becomes a link to the package's website, with muted braces (src/r-packages.json: the pkgdown site,
// or CRAN for packages without one),
// after a mini hex if there is a sticker (src/assets/hex/<name>.webp).
// Code stays as it is; in headings and links the name is styled but not linked.
import fs from 'node:fs';
import path from 'node:path';
import { SKIP, visit } from 'unist-util-visit';

const HEXES = path.resolve('src/assets/hex');
const WIDTH = 20; // px; Astro adds a 2x version

const el = (tagName, properties, children) => ({ type: 'element', tagName, properties, children });
const text = (value) => ({ type: 'text', value });
const brace = (value) => el('span', { className: ['brace'] }, [text(value)]);

/** The sticker as an image that Astro resizes, like one written in the Markdown file itself. */
function hex(name, file) {
  const sticker = path.join(HEXES, `${name.toLowerCase()}.webp`);
  if (!file.path || !file.data.astro || !fs.existsSync(sticker)) return [];
  const src = path.relative(path.dirname(file.path), sticker).split(path.sep).join('/');
  const images = (file.data.astro.localImagePaths ??= []);
  if (!images.includes(src)) images.push(src);
  return [el('img', { src, alt: '', width: WIDTH, height: Math.round(WIDTH * 1.1547) }, [])];
}

function render(value, linked, file, packages) {
  // Split on {name}: every second part is a name.
  const parts = value.split(/\{([A-Za-z][A-Za-z0-9.]*)\}/);
  return parts.flatMap((part, i) => {
    if (i % 2 === 0) return part ? [text(part)] : [];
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
