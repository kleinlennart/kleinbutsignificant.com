# Decisions

Why the site is the way it is, newest first. One entry per choice someone could question later: a design rule, a tool, a pattern that was dropped. Upgrades go in [MAINTENANCE.md](MAINTENANCE.md), writing and design rules in [STYLE.md](STYLE.md).

Each entry: what was decided, why, what else was considered. If a decision changes, add a new entry and mark the old one as replaced.

## 2026-12-30

### The regression tables post keeps its own function, and points to {papertable}

The post teaches `regression_table()`, renamed from `reg_table()`, because the package has a function with that name. A line in the introduction and a section at the end lead to [{papertable}](https://github.com/kleinlennart/papertable), which does more. Its code there is shown but not run, so the site doesn't need the package. Considered: building the post on the package (a rewrite, and the reader no longer sees how it works), and a footnote (easy to miss).

## 2026-12-29

### `{Quarto}`, `{HTML}`, and `{PDF}` with their logo

Quarto is a tool like `{uv}`: logo and link at every mention. HTML and PDF get a logo only where a post is about the output. PDF has none in Simple Icons, so it is Phosphor's filled file icon in the red of the drawings. Considered: the Acrobat file icons of vscode-icons (unreadable at text size).

### Table titles: bold number, plain title, on the left

**Table 1.** Education and Trust in Politicians, in the PDF and on the site. Readers look for the number. The APSA manual sets the wording and the capitals, not the weight. Considered: all plain, as in the manual's example, and all bold, as in the APSR template.

### Regression tables: Markdown inside, LuaLaTeX outside

`reg_table()` ends with `format_tt(markdown = TRUE)`: it sets *Source:*, *Note:*, *p*, and *N* in italics and escapes special characters, in LaTeX and HTML. Negative numbers get a real minus from `scales::label_comma(style_negative = "minus")`, and fixed effects say "Yes" instead of "X". Considered: a second function with regular expressions for each format (long, and unreadable for beginners), and tabularray's `remark{}` for the labels (tinytable writes only `note{}`).

The post compiles with LuaLaTeX, which the LaTeX Project [recommends for new documents](https://latex3.github.io/tagging-project/documentation/usage-instructions). pdfLaTeX, still the default in Overleaf, stops at the minus sign, so the post tells readers to switch. Considered: extra preamble lines for pdfLaTeX, and table and caption in Source Sans 3 (both made the preamble too complicated for an example).

### A Share menu on every post

"Copy link" for colleagues, "Copy link to Markdown" (the `.md` address) for AI models that open links, and "Copy as Markdown" (the text) for those that don't ([Share.astro](../src/components/Share.astro)). It replaces the single "Copy as Markdown" button. The links are always the public address, also on the dev server. Considered: "Copy link for AI" as the name.

### LaTeX updates come from a dated snapshot

`pnpm maintain` updates TinyTeX from the TeX Live archive of 7 days ago ([texlive.mjs](../scripts/texlive.mjs)): the same waiting time as for the other packages, and the day in [.texlive-snapshot](../.texlive-snapshot) is enough to install the same versions again. The [latex-manuals](https://github.com/kleinlennart/latex-manuals) skill reads the same file. The PDFs are committed, so nobody needs LaTeX to build the site. Considered: the live server (no waiting time, not repeatable), and Docker or Nix (too much for one post).

### LaTeX packages in sans serif

`[biblatex]{.pkg}`: the font of the interface, with a link to CTAN at the first mention ([rehype-latex-packages.mjs](../src/plugins/rehype-latex-packages.mjs)). There is no official rule, but LaTeX's own documentation and the TUGboat authors' guide mark packages, mostly in sans serif. Considered: braces and a hex as for R packages (an R habit, and the LaTeX logo repeats in every line), and code font (looks like commands and options).

### UI icons come from Phosphor

Thin lines and square corners, like the rules and boxes of the site. Considered: Octicons (used before; heavier), Lucide and Tabler (rounder). The link to Markdown has a document icon, not the Markdown logo. All icons and signs are listed in [STYLE.md](STYLE.md#icons-signs-and-logos).

## 2026-12-28

### Posts of one day are sorted by time

A post can have a time in `date`; it only sorts. Pages, Markdown copies, and the RSS feed show the day. Before, posts of the same day were listed by folder name.

### Regression tables: {modelsummary} with one small function

The post builds every table with `reg_table()`, a thin wrapper that readers can save and reuse, and takes fixed effects from `fixest::feols()`. Dropped: a helper that worked out the "Country fixed effects" row from `lm()` with country dummies (hacky, a poor template), and a switch between APSA and APA style (too much for one post).

### Explainer drawings are our own SVG, with UN blue

A workflow is shown as a row of small drawings with arrows between them and a general caption under each, both flush left ([_steps.html](../content/writing/regression-tables-r/_steps.html), `.steps` in [prose.css](../src/styles/prose.css)). Grey shapes, UN blue `#009edb` for the one thing to follow. They use the site's fonts, follow light and dark, and stack on phones. Considered: D2 and Mermaid, which give technical flowcharts of boxes and labels; one line flowing through all the drawings; tiles behind them (they indent the drawings); orange as the accent.

### LaTeX code sits in a named file

A block with a file name (` ```{.latex filename="main.tex"} `) gets a frame, a bar with the name, and "LaTeX" on the right. In the R posts, LaTeX looked like more R code, and nothing said that it belongs in another file. The background is lighter than R code, but not white. Considered: only a grey label in the corner (easy to miss), and a green line with a label (one more colour).

### Terminal commands get a bar

Shell code has the same bar as a named file, with "Terminal" on the left and "Bash" on the right. Learners often mix up the terminal and the R console. The site adds it by itself. Considered: a grey label in the corner (easy to miss, and the copy button sits there), and a `$` before each command (doesn't name the shell, and must stay out of the copied text).

### Light/dark switch: a half-filled disc

At the end of the menu, in its grey, and it turns over when clicked ([ThemeToggle.astro](../src/components/ThemeToggle.astro)). The site follows the system until a reader picks the other mode; picking the system's mode again goes back to following it. Print is always light. Considered: sun and moon icons (on every other site), and a third "system" setting (one more thing to explain, and the switch gets there by itself).

### Subtitle and description are separate

`subtitle` shows under the title, `description` only where a post is shared (link previews, search results, RSS, `llms.txt`). One field did both before, so a post without a subtitle was shared with the site's general text. Without a `description`, the subtitle is used. Project and other pages keep one field.

### Small signs after links: ↗ to other sites, ° to other posts

The ↗ is the one from the project cards; the ° marks links between posts, as on LessWrong. An → like on the home page was tried first. Only links in running text get a sign. Not {packages} (they have their hex), functions in code font, or written-out URLs: those already show what they are, and an arrow on each would clutter the text.

Links to a GitHub repo also get its logo in front, in the grey of the signs and with the ↗ kept, as on the project cards. Not links to a file or page inside a repo: there the logo distracted from the sentence.

### Computed numbers stand out in the text

Numbers that R fills in are set in semibold Source Sans, the font of the charts and tables. Round figures in the prose stay plain. Considered: bold in the text font (looks like emphasis), code font (looks like code), a grey background, and the colours of the chart lines (most numbers have none).

### One chart style for R posts

`theme_blog()` in [theme-blog.R](../scripts/theme-blog.R): Source Sans 3, ink and grey, horizontal grid lines only, takeaway as the title, and Okabe-Ito for groups, because colour-blind readers can tell it apart. Its yellow is left out: too pale on white. Tried and dropped: brand yellow with a black outline (ugly), soft blue and gold, grey and gold. Open: a highlight colour for charts with a single series.

Each chart is saved in a light and a dark version, and the page picks one. The dark one is the same SVG with the site's greys swapped, so no chart is drawn twice. The alternative, a white box in dark mode, glares.

### "Copy as Markdown" on every post

*Replaced on 2026-12-29: now part of the Share menu.* Readers hand posts to an AI agent, so each post has a button that copies its `.md` copy. That copy is now shorter: function names lose their help links, tables their padding, and images are Markdown instead of HTML. The same text is at `<url>.md` for agents that fetch it themselves.

### Tags come from one list

Posts use the tags in [tags.json](../src/tags.json); `pnpm lint:prose` reports any other. Before, tags were free text and drifted (`dataviz`, `data vizualisation`), and Obsidian completes them only in `.md`, not in `.qmd`. Tag pages wait until there are more posts.

### Share images: a title card per post

`shareImage` in the frontmatter, made with `pnpm cover posts/<slug>`: title, name, and the packages the post is about. Posts without one keep the site's default image; `pnpm lint:prose` lists them, since every published post should have one.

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
- **Considered:** data frames as site tables (`df-print: kable`), which looked less analytical; one framed card for code and output, dark code with light output, and pale blue code with a blue edge.

### Quarto posts render on save

`pnpm dev` renders a `.qmd`/`.Rmd` when it is saved ([quarto-render.mjs](../src/integrations/quarto-render.mjs)). One command for everything, instead of a second one per post (`pnpm watch`).

### Table of contents: only at the side, off by default

`showToc: true` turns it on for a post. Tried and dropped: a fold-out list at the top of the post (ugly), and showing it automatically on long posts (should be a choice). Not called `toc`, because Quarto has an option with that name and writes its own list into the post.

### Code never scrolls sideways

Long lines wrap, and code is written for 60 characters, which fits the text column. Considered: a wider text column.

### R packages as `{readr}`

Braces, a link to the package's website, and a mini hex where there is a good one. Considered: plain text, as in the tidyverse style guide, and code font. The website list is one file, [r-packages.json](../src/r-packages.json). `pnpm hexes` ([hexes.mjs](../scripts/hexes.mjs)) downloads the stickers; only real hexagons count, and packages without one keep just the braces.

### Tools with their logo: `{uv}`, `{Docker}`, `{Overleaf}`

Logo and link at every mention: consistent, and it makes the posts more interesting and easier to follow. Packages (uv) are in sans serif without a sign, services in the text font with ↗. Considered: the logo only at the first mention (an option for later, for a post that names one tool very often), and LaTeX's logo (it repeats the word). TeX Live, TinyTeX, and CTAN have no logo.

### R functions link to their help page at every mention

Was: first mention only. Changed because the link is useful context wherever it appears.
