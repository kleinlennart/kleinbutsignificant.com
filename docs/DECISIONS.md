# Decisions

Why the site is the way it is, newest first. One entry per choice someone could question later: a design rule, a tool, a pattern that was dropped. Upgrades go in [MAINTENANCE.md](MAINTENANCE.md), writing and design rules in [STYLE.md](STYLE.md).

Each entry: what was decided, why, what else was considered. If a decision changes, add a new entry and mark the old one as replaced.

## 2026-12-28

### "Copy as Markdown" on every post

Readers hand posts to an AI agent, so each post has a button that copies its `.md` copy. That copy is now shorter: function names lose their help links, tables their padding, and images are Markdown instead of HTML. The same text is at `<url>.md` for agents that fetch it themselves.

### Tags come from one list

Posts use the tags in [tags.json](../src/tags.json); `pnpm lint:prose` reports any other. Before, tags were free text and drifted (`dataviz`, `data vizualisation`), and Obsidian completes them only in `.md`, not in `.qmd`. Tag pages wait until there are more posts.

### Share images: a title card per post

`shareImage` in the frontmatter, made with `pnpm cover posts/<slug>`: title, name, and the packages the post is about. Posts without one keep the site's default image.

### Real survey data stays out of the repo

The import post shows made-up data, so readers can run it, and quotes numbers from the real European Social Survey. [test-import-ess.R](../scripts/test-import-ess.R) reproduces them from files in `data/ess/`, which git ignores: the ESS asks people to link to its Data Portal instead of hosting copies.

### Own style linter instead of Vale

`pnpm lint:prose` ([lint-prose.mjs](../scripts/lint-prose.mjs)) checks posts against [STYLE.md](STYLE.md), in CI too. Vale is the usual tool, but it is one more program to install, and these rules need the site's own package list and look at links and code blocks. Rules that can't be wrong are errors; Oxford commas and package names are warnings.

### Sections of a post: a line in the margin, or numbers

Main sections (`##`) were 25 px and subsections 20 px, too alike to find your way. Sections are now 30 px with more space above and a short line in the left margin. `numberSections: true` shows numbers there and in the side TOC instead, for longer guides where "see section 4" helps. Considered: a line across the column (looks like the lines in tables), and size and space alone.

### Code and output look different ("Ink")

- **Output** hangs below its code on the bare page, on a thin line, like a margin note ([rehype-code-output.mjs](../src/plugins/rehype-code-output.mjs)). In printed tibbles, the header, column types, and row numbers step back; `NA` stands out. Before, both were the same grey box.
- **Colours** are the site's own ([code-theme.mjs](../src/code-theme.mjs)): function names blue, strings green, constants red, the rest black or grey. They replace `min-light` / `min-dark`, which came with the rebuild (2026-11-07) "to match the black & white look"; no comparison was written down. In R code they made commas as loud as function names, and comments were too faint.
- **Comments** stay in code font, in grey. Tried in serif italic: they stood out too much.
- **Highlighter:** still Shiki. It ships with Astro, colours the code at build time so readers load no script, and its R grammar tells packages, functions, arguments, strings, and constants apart.
- **Considered:** one framed card for code and output, dark code with light output, and pale blue code with a blue edge.

### Quarto posts render on save

`pnpm dev` renders a `.qmd`/`.Rmd` when it is saved ([quarto-render.mjs](../src/integrations/quarto-render.mjs)). One command for everything, instead of a second one per post (`pnpm watch`).

### Table of contents: only at the side, off by default

`showToc: true` turns it on for a post. Tried and dropped: a fold-out list at the top of the post (ugly), and showing it automatically on long posts (should be a choice). Not called `toc`, because Quarto has an option with that name and writes its own list into the post.

### Code never scrolls sideways

Long lines wrap, and code is written for 60 characters, which fits the text column. Considered: a wider text column.

### R packages as `{readr}`

Braces, a link to the package's website, and a mini hex where there is a good one. Considered: plain text, as in the tidyverse style guide, and code font. The website list is one file, [r-packages.json](../src/r-packages.json).

### R functions link to their help page at every mention

Was: first mention only. Changed because the link is useful context wherever it appears.
