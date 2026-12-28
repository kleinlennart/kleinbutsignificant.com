import fs from 'node:fs';
import path from 'node:path';

// Plots from Quarto, which are still raw HTML at this point:
// - `#| fig-alt` arrives as data-fig-alt, which screen readers ignore: make it `alt`.
// - A chart with a dark copy next to it (plot-1.svg, plot-1-dark.svg; scripts/theme-blog.R) follows
//   the reader's light or dark mode (ThemeToggle.astro rewrites `media` when they switch).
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
  };
}
