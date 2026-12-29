// @ts-check
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import rehypeCallouts from 'rehype-callouts';
import rehypeCitation from 'rehype-citation';
import remarkObsidian from './src/plugins/remark-obsidian.mjs';
import rehypeSidenotes from './src/plugins/rehype-sidenotes.mjs';
import rehypeCodeFile from './src/plugins/rehype-code-file.mjs';
import rehypeCodeLinks from './src/plugins/rehype-code-links.mjs';
import rehypeCodeOutput from './src/plugins/rehype-code-output.mjs';
import rehypeDecimalAlign from './src/plugins/rehype-decimal-align.mjs';
import rehypeLatexPackages from './src/plugins/rehype-latex-packages.mjs';
import rehypeQuartoFigures from './src/plugins/rehype-quarto-figures.mjs';
import rehypeRPackages from './src/plugins/rehype-r-packages.mjs';
import rehypeExternalLinks from './src/plugins/rehype-external-links.mjs';
import rehypeCiteLinks from './src/plugins/rehype-cite-links.mjs';
import { inkLight, inkDark } from './src/code-theme.mjs';
import contentAssets from './src/integrations/content-assets.mjs';
import quartoRender from './src/integrations/quarto-render.mjs';

// Read here and passed on as an option, so a change re-renders the posts that Astro has cached.
const rPackages = new URL('./src/r-packages.json', import.meta.url);

const pluginVersion = createHash('sha256')
  .update(
    fs
      .globSync('src/plugins/*.mjs', { cwd: import.meta.dirname })
      .sort()
      .map((file) => fs.readFileSync(new URL(file, import.meta.url), 'utf8'))
      .join('\n'),
  )
  .digest('hex')
  .slice(0, 8);

// https://astro.build/config
export default defineConfig({
  site: 'https://www.kleinbutsignificant.com',
  trailingSlash: 'ignore',
  // Fixed dev port for `pnpm dev` and `pnpm dev:public`: fail if it's taken instead of drifting to 4322…
  // A stray server from a closed terminal is the usual cause: run the "dev:stop" task.
  server: { port: 4321 },
  vite: { server: { strictPort: true } },
  // Responsive srcset for all images, including Markdown ones (photos are camera-sized originals).
  image: { layout: 'constrained', responsiveStyles: true },
  integrations: [
    mdx(),
    sitemap({ filter: (page) => !/\/(research-)?stack\/$/.test(page) }), // noindex
    contentAssets({ sections: ['writing'] }),
    quartoRender(), // dev only: saving a .qmd/.Rmd renders it
    {
      name: 'watch-r-packages', // the dev server picks up a new package by itself
      hooks: { 'astro:config:setup': ({ addWatchFile }) => addWatchFile(rPackages) },
    },
  ],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkObsidian],
      rehypePlugins: [
        [rehypeCallouts, { theme: 'obsidian' }],
        // Pandoc-style citations ([@key], [@key, p. 12], @key) from the Zotero export
        // (Better BibTeX → Better CSL JSON, "keep updated"). APSA style, same file Quarto uses.
        // The reference list goes at the end of the post, or where the post has `[^ref]`.
        [
          rehypeCitation,
          {
            path: fileURLToPath(new URL('.', import.meta.url)),
            bibliography: 'content/references.json',
            csl: 'csl/apsa.csl',
            linkCitations: true,
          },
        ],
        rehypeCiteLinks, // DOIs/URLs in the reference list become links
        rehypeSidenotes,
        rehypeQuartoFigures, // plot descriptions from Quarto
        rehypeDecimalAlign, // numbers in tables line up on the point
        rehypeCodeFile,
        rehypeCodeOutput, // what code printed looks different from code
        rehypeCodeLinks, // [`labels`](#labels) jumps to that line of code
        // {readr} links to the package's website
        [rehypeRPackages, { packages: JSON.parse(fs.readFileSync(rPackages, 'utf8')) }],
        rehypeLatexPackages, // [biblatex]{.pkg}: sans serif, first mention links to CTAN
        // `version` is only for Astro: it renders posts again when the config changes, but doesn't
        // notice changed plugin code.
        [rehypeExternalLinks, { version: pluginVersion }],
      ],
    }),
    shikiConfig: {
      themes: { light: inkLight, dark: inkDark },
      defaultColor: 'light-dark()', // follows color-scheme, so the light/dark switch too
      wrap: false,
    },
  },
});
