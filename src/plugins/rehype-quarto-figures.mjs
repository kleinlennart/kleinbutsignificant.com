import fs from 'node:fs';
import path from 'node:path';

// Plots and tables from Quarto, which are still raw HTML at this point:
// - `#| fig-alt` arrives as data-fig-alt, which screen readers ignore: make it `alt`.
// - A chart with a dark copy next to it (plot-1.svg, plot-1-dark.svg; scripts/theme-blog.R) follows
//   the reader's light or dark mode (ThemeToggle.astro rewrites `media` when they switch).
// - A table's title goes above it (APSA), with a bold number. Quarto's Markdown has it below and ignores
//   tbl-cap-location.
export default function rehypeQuartoFigures() {
  return (tree, file) => {
    const withDarkCopy = (img) => {
      const src = img.match(/\ssrc="([^"]+)\.svg"/)?.[1];
      if (!src || !file.path) return img;
      const dark = `${src}-dark.svg`;
      if (!fs.existsSync(path.resolve(path.dirname(file.path), decodeURI(dark)))) return img;
      return `<picture><source srcset="${dark}" media="(prefers-color-scheme: dark)">${img}</picture>`;
    };
    const visit = (node) => {
      if (node.type === 'raw') {
        node.value = node.value
          .replaceAll(/\sdata-fig-alt="/g, ' alt="')
          .replaceAll(/<img\b[^>]*>/g, withDarkCopy);
      }
      node.children?.forEach(visit);
    };
    visit(tree);

    const nodes = tree.children;
    const isRaw = (node, start) => node.type === 'raw' && node.value.trimStart().startsWith(start);
    nodes.forEach((node, i) => {
      if (!isRaw(node, '<div id="tbl-')) return;
      const end = nodes.findIndex((other, j) => j > i && isRaw(other, '</div>'));
      const title = nodes.slice(i, end).findLastIndex((other) => other.tagName === 'p') + i;
      if (title <= i) return;
      const [paragraph] = nodes.splice(title, 1);
      nodes.splice(i + 1, 0, paragraph);
      const text = paragraph.children[0];
      const number = text?.type === 'text' && text.value.match(/^Table\s\d+\./)?.[0];
      if (!number) return;
      text.value = text.value.slice(number.length);
      paragraph.children.unshift({
        type: 'element',
        tagName: 'strong',
        properties: {},
        children: [{ type: 'text', value: number }],
      });
    });
  };
}
