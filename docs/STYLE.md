# STYLE

## Writing

`pnpm lint:prose` checks the rules marked with ✓; Oxford commas, package names, and missing share images or descriptions are warnings. To allow a case, put `<!-- lint-ignore <rule> -->` on the line above.

- use Oxford comma ✓
- plain sentences that say something the reader needs. Cut filler and remarks about the source ("Its rules for tables fit on two pages")
- side facts go in a footnote of one or two sentences with a link; long lists of options go to `docs/research/`
- describe tests without "I": "When running the same task …", not "I ran the same task …"
- title case for short titles: "Research Stack Map", "Getting Data into R"
- `subtitle` is the line under the title; optional, no full stop at the end ✓
- `description` is only for sharing: link previews, search results, RSS, and `llms.txt`. 50–170 characters; without it, the subtitle is used ✓
- tags come from `src/tags.json`; add a new one there first ✓
- two posts on one day: add the time to `date`, in UTC (`'2026-12-28T21:28Z'`). Without it, they are listed by folder name. The page still shows only the day
- numbers from data are computed, not typed: `` `r num(ess$people)` ``. They then show in semibold Source Sans, like in the charts; for percentages, put the sign in the code (`pct()`). Slow tests save their results as a CSV next to the post. Where words depend on a number ("five variables differ"), a `stopifnot()` in the setup chunk stops the render when it no longer holds (example: `duckdb-for-social-science.qmd`)
- results stay as R prints them (no `df-print: kable`): it looks more analytical
- code in posts: at most 60 characters per line, which fits the text column; longer lines wrap ✓
- readers copy the code, so it is a template: the standard way in the field, no clever helpers (`fixest::feols(y ~ x | country)`, not a function that builds the fixed-effects row)
  - `pkg::fun()` inside functions, as in R packages; named arguments where the call isn't obvious (`models = list(…)`)
  - regression models are `lm_simple`, `lm_fe`, `lm_controls`; a cleaned dataset gets a new name instead of overwriting the old one
  - a short comment on lines a beginner can't guess, such as `options()` or what the names in a vector do
- labels for tables and figures: outcome first, then the main variable, with hyphens (`trust-education`)
- LaTeX in posts always names its file: ` ```{.latex filename="main.tex"} ` in a `.qmd`; in a `.md`, a bold line `**main.tex**` right before the block. R code only when readers save it as a file: `#| filename: "R/utils/reg_table.R"`
- R code in text follows the [tidyverse style guide](https://style.tidyverse.org/documentation.html):
  - ✓ packages in braces, every time: `{readr}`. No code font and no "the {readr} package". The site links it to the package's website and mutes the braces; add new packages to `src/r-packages.json`, and their hex sticker to `src/assets/hex/<name>.webp` for the mini hex.
  - package names keep their own spelling, lowercase at the start of a sentence too
  - functions with parentheses, in code font: `` `read_csv()` ``; arguments, values, and file names in code font as well
  - `{Python}` and `{R}` put the language's logo before the word. `{Python}`: at the first mention. `{R}`: almost never, since most posts are about R anyway; it fits in a post about Python
  - `{tidyverse}` too, without "the"; "base R" is plain words
- ✓ Link R functions in text to their help page at every mention, not only the first. Code blocks and headings stay plain. Get the URL from downlit rather than guessing it, since many functions live on a page named after another one (`read_csv()` is on readr's `read_delim` page):
  ```sh
  Rscript -e 'downlit::autolink_url("readr::read_csv()")'
  # https://readr.tidyverse.org/reference/read_delim.html
  ```
  Then write `` [`read_csv()`](https://readr.tidyverse.org/reference/read_delim.html) ``. Code blocks in slide decks get this automatically with `code-link: true`.

- an object explained in the text, away from its code, can link to the line that makes it: ``[`labels`](#labels)`` jumps to `labels <-`, and ``[`vcov`](#vcov)`` to the argument `vcov = …`

## Charts

R posts load [scripts/theme-blog.R](../scripts/theme-blog.R) in their setup chunk (the template does). It sets `theme_blog()`, the default size, and saves a dark copy of each chart. After changing it, render older posts again with `pnpm render <slug>`.

- clean and minimal: no outlines, boxes, or vertical grid lines; Source Sans 3
- title: the takeaway in at most 45 characters; subtitle: what is measured, with the unit, so the y-axis needs no title
- name lines directly at their end, in ink, not in the line's colour; no legend. Dots only at the line ends
- colours: what people associate with the thing (packages, parties, countries), taken from or close to `blog_colors`; otherwise `blog_colors` in order (Okabe-Ito without its yellow). A pale brand colour gets a darker version, never an outline
- greys and black only from `blog_light`: other greys stay the same in dark mode
- reference lines thin, solid, and grey, with a short label
- left edge flush with the text, no indent; 5.5 inches wide (the default), so the text stays readable on phones; check phone width and dark mode
- every chart has a `fig-alt` with its key numbers

## Output from LaTeX

- show a picture of the compiled page that links to the PDF (`<figure class="paper">`), not an embedded viewer. A script makes both from the code in the post, so they are proof: `Rscript scripts/test-regression-tables.R --save`
- a file that R writes and nobody edits, such as the `.tex` of a table: folded (`<details>`), from the real file with `{{< include >}}`, with a download link

## Explainer drawings

- a workflow is a row of small drawings (`.steps`), not a flowchart: copy [_steps.html](../content/writing/regression-tables-r/_steps.html). Pretty before technical: no code or object names in it
- captions describe the step in general, not the example of the post
- grey shapes, UN blue `#009edb` only for the one thing to follow; other colours only where they name a thing (red PDF label, the Mac window buttons)
- packages and functions: hexes in the order they run (`.chain`, in the same post), a box around what one function hides, grey arrows (the hexes bring the colour). Written as Markdown inside `<figure>` and `<section>`, because Quarto drops `:::` divs from the `.md`

## Icons, signs, and logos

Look here before adding one: use what exists, then the same source, never a new icon set. No emojis on the site.

| What | Where it shows | Source |
| --- | --- | --- |
| UI icons | Share menu, copy button on code, ✓ after copying | [Phosphor](https://phosphoricons.com), regular weight, in [icons.ts](../src/lib/icons.ts); add a path there |
| heart | footer | Phosphor, filled, inline in [Base.astro](../src/layouts/Base.astro) |
| half-filled disc | light/dark switch | own drawing, [ThemeToggle.astro](../src/components/ThemeToggle.astro) |
| envelope | home page | own drawing, [SocialIcons.astro](../src/components/SocialIcons.astro) |
| brand logos, one colour | social icons, GitHub on project cards, `/stack/` | Simple Icons: paths in [consts.ts](../src/consts.ts), the `simple-icons` package on `/stack/` |
| brand logos, in colour | `/stack/`, `{R}` and `{Python}` in posts | `src/assets/stack/`, downloaded by `pnpm logos` |
| hex stickers | `{readr}` in posts, under post titles, share images | `src/assets/hex/<name>.webp` |
| callout icons | callouts in posts | Lucide, built into `rehype-callouts` |
| ↗ to other sites, ° to other posts | after links; ↗ also on project cards and reports | own SVG signs in [prose.css](../src/styles/prose.css) (`--sign`); the character ↗ on cards |
| → ↓ | home page links, steps in drawings and hex chains | characters in the text font |

- UI icons are 16 px and `--color-muted`, or the colour of their text; an icon has a text label or an `aria-label`
- colour comes only from logos and hexes, never from UI icons

## Share images

Every published post gets a title card ✓ (`shareImage: ./share.png`); without one, link previews show the headshot. Copy `scripts/covers/posts/import-data-r.html`, change the title and hexes, and run `pnpm cover posts/<slug>`. Something without a hex sticker gets a tile like `duckdb.svg` there. Posts in the archive don't need a card.

## Project covers

- Screenshots where the project has a site worth showing (16:10, 2880×1800): `pnpm shot <slug> <url>` (1440×900 at 2×, light mode).
- Otherwise a made cover: `scripts/covers/<slug>.html`, rendered with `pnpm cover <slug>` to `content/projects/images/<slug>.png` (headless Chrome).
- Every made cover links `scripts/covers/cover.css` and uses its tokens: background `#f5f4f2` (same as the Fun covers), white tiles with the shared shadow, Source Sans 3 for the name, `.line` bars for abstract text. Don't hard-code new colours there; add a token if one is missing.
- Give each made cover one colour accent from the tokens (`--cover-red`, `-orange`, `-green`, `-blue`) or the project's brand colour, so they don't look grey. Agent skills get a muted "skill" suffix after the name. R packages get a hex sticker with an R-blue rim (`--cover-r-blue`) and `{name}` with muted braces (example: `scripts/covers/cput.html`).
- Example: `scripts/covers/zotero-quick-highlight.html`.
