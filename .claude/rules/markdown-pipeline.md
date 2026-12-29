---
paths:
  - "astro.config.mjs"
  - "src/plugins/**"
  - "src/integrations/**"
  - "src/styles/prose.css"
  - "csl/**"
---

# Markdown pipeline

[astro.config.mjs](../../astro.config.mjs) uses the `unified()` processor from `@astrojs/markdown-remark`. Astro 7 defaults to the native Sätteri processor, which can't run remark/rehype plugins. Custom plugins live in `src/plugins/`:
- `remark-obsidian.mjs`: `[[note]]`, `[[note|label]]` and `![[image.png]]`, resolved by file name across `content/`. Its `urlFor()` must match the routes in `src/pages/`.
- `rehype-sidenotes.mjs`: GFM footnotes become Tufte-style margin notes on wide screens, with plain footnotes on mobile. This is CSS-only, in `src/styles/prose.css`; a script in `Article.astro` lets readers fold a margin note by its number.
- `rehype-quarto-figures.mjs`: a plot's `#| fig-alt` becomes the image's `alt` (Quarto writes it as `data-fig-alt`), and a chart with a `-dark.svg` copy next to it follows the reader's light or dark mode. [scripts/theme-blog.R](../../scripts/theme-blog.R) writes that copy. A table's title (`tbl-cap`) moves above the table.
- `rehype-code-output.mjs`: an unlabelled block right after a code block is that code's output and gets the class `output`. Label a block (` ```text `) to keep it a normal code block. Code colours: `src/code-theme.mjs`, for Shiki.
- `rehype-code-file.mjs`: a bold file name right before a code block (Quarto writes it for `filename=`) becomes a header bar on that block, with the language ("LaTeX", "R"). `bash` and `sh` blocks without a file name get the bar "Terminal".
- `rehype-code-links.mjs`: ``[`labels`](#labels)`` in the text jumps to the line `labels <-` in the post's code (or, for an argument, to `vcov = …`), which lights up. Only where the link is written.
- `rehype-r-packages.mjs`: `{readr}` in text becomes a link to the package's website, from `src/r-packages.json`. Unlisted names stay as written.
- `rehype-decimal-align.mjs`: numbers in right-aligned table columns (`---:`) line up on the decimal point.
- `rehype-external-links.mjs`: links to other sites open in a new tab; those in running text get the class `outlink` (↗; to a GitHub repo also `github`, its logo in front), and links from one post to another `postlink` (°); the signs are in `prose.css`.
- `rehype-callouts` (Obsidian theme) handles `> [!note]` callouts.
- `rehype-citation` formats Pandoc citations (`[@key]`, `[@key, 12]`, `@key`) for every post type, APSA style (`csl/apsa.csl`), from `content/references.json`. Better BibTeX in Zotero auto-exports that file (Better CSL JSON, "keep updated") from one collection. Quarto runs with `citeproc: false`, so `.qmd` posts keep `[@key]` in their `.md` and get the same formatting at build. The reference list goes at the end, or at `[^ref]`; unknown keys stay visible as `[@key]`.

[src/integrations/content-assets.mjs](../../src/integrations/content-assets.mjs) serves every non-source file in a post folder at the post URL, in dev and in build. Raw HTML from Quarto (`<img src="slug.markdown_strict_files/...">`, htmlwidget libs) and embedded standalone HTML therefore work with relative paths. Markdown-syntax images are additionally optimised by Astro.

Astro caches rendered posts and only notices config changes, so `astro.config.mjs` passes a hash of `src/plugins/` as an option. While developing a plugin, restart the dev server to see the change. The same goes for `src/r-packages.json`.
