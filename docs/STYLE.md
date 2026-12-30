# STYLE

## Writing

`pnpm lint:prose` checks the rules marked with ✓; Oxford commas, package names, and missing share images or descriptions are warnings. To allow a case, put `<!-- lint-ignore <rule> -->` on the line above.

### Text

- plain sentences that say something the reader needs. Cut filler and remarks about the source ("Its rules for tables fit on two pages")
- each paragraph picks up where the last one ended. After a problem, say what the example shows before the solution; no jump to "The fix is simple"
- a real example beats a description, and it is tested: an error quoted in a post is the one LaTeX or R prints
- no sweeping claims ("the manual says nothing about it"). Say what was checked, and leave room for exceptions: "many packages", "can be outdated"
- describe tests without "I": "When running the same task …", not "I ran the same task …"
- side facts go in a footnote of one or two sentences with a link; long lists of options go to `docs/research/`
- a tool that readers may not know gets such a footnote where it first appears: what it does, and how it relates to what they do know (`tlmgr`)
- say where files end up on the reader's computer, for Mac and Windows
- show the practice worth copying, and give the reason in a footnote (install a skill per repo, not for all projects)
- text that the owner wrote, such as a rule to copy, stays word for word
- use Oxford comma ✓

### Frontmatter

- title case for short titles: "Research Stack Map", "Getting Data into R"
- `subtitle` is the line under the title; optional, no full stop at the end ✓
- `description` is only for sharing: link previews, search results, RSS, and `llms.txt`. 50–170 characters, best 120–155, since search results cut longer ones: the words people search for come first (LaTeX, TinyTeX), then what the post helps with, in plain sentences. Without it, the subtitle is used ✓
- tags come from `src/tags.json`; add a new one there first ✓
- two posts on one day: add the time to `date`, in UTC (`'2026-12-28T21:28Z'`). Without it, they are listed by folder name. The page still shows only the day

### Names, logos, and links

The same thing looks the same in every post, so a new look also goes into the current posts (not the archive), and `pnpm lint:prose` gets a rule that finds what was missed.

| What | Write in a `.qmd` | Shows |
| --- | --- | --- |
| R package, also `{rig}` | `{readr}`, every time ✓ | hex, braces, link |
| other package or tool | `{uv}`, `{Quarto}`, every time ✓ | logo, sans serif, link |
| service | `{Docker}`, `{Overleaf}`, every time ✓ | logo, link with ↗ |
| language | `{Python}` at the first mention; `{R}` almost never, since most posts are about R | logo |
| file format | `{HTML}`, `{PDF}`, once, where the text is about the output | logo |
| LaTeX package | `[biblatex]{.pkg}`, every time | sans serif; the first one links to CTAN |
| repo | `[kleinlennart/latex-manuals](https://github.com/…)`, named like the repo | GitHub logo, link with ↗ |
| page of a service, or file in a repo | normal link: `[TeX Live version](…)`, `[this script](…)` | ↗, no logo: it would distract |
| tool without a logo | link at the first mention ✓: `[TinyTeX](…)`, LaTeX, LuaLaTeX, pdfLaTeX, CTAN | ↗ |
| tool that every reader knows | plain: Git | |
| number from data, version | `` `r num(x)` ``, `[2025A]{.num}` | semibold sans serif |
| function, argument, command, option, file name | `` `read_csv()` ``, `` `\fakeverb` `` | code font |

- readers see braces only around R packages. For everything else, such as `{Quarto}`, `{HTML}`, or `{Overleaf}`, they are just how the source asks for the logo, and the page shows the plain word. If the braces of a new name show up on the dev server, it needs a restart
- in a `.md`, a LaTeX package is `<span class="pkg">biblatex</span>`
- new R package: `src/r-packages.json`, then `pnpm hexes`. New tool or service: `TOOLS` in [rehype-r-packages.mjs](../src/plugins/rehype-r-packages.mjs) and its logo in `scripts/stack-logos.mjs`, then `pnpm logos`
- numbers from data are computed, not typed: `` `r num(ess$people)` ``. They then show in semibold Source Sans, like in the charts; for percentages, put the sign in the code (`pct()`). Slow tests save their results as a CSV next to the post. Where words depend on a number ("five variables differ"), a `stopifnot()` in the setup chunk stops the render when it no longer holds (example: `duckdb-for-social-science.qmd`)
- version numbers get the same look. The current version of an R package is computed (`packageVersion()`); a version in which something changed is typed, because it stays the same
- R code in text follows the [tidyverse style guide](https://style.tidyverse.org/documentation.html):
  - ✓ packages in braces, every time: `{readr}`. No code font and no "the {readr} package". The site links it to the package's website and mutes the braces; `pnpm hexes` downloads the hex sticker if there is an official one, and `pnpm lint:prose` finds packages where this was forgotten.
  - package names keep their own spelling, lowercase at the start of a sentence too
  - functions with parentheses, in code font: `` `read_csv()` ``; arguments, values, and file names in code font as well
  - `{tidyverse}` too, without "the"; "base R" is plain words
- ✓ Link R functions in text to their help page at every mention, not only the first. Code blocks and headings stay plain. Get the URL from downlit rather than guessing it, since many functions live on a page named after another one (`read_csv()` is on readr's `read_delim` page):
  ```sh
  Rscript -e 'downlit::autolink_url("readr::read_csv()")'
  # https://readr.tidyverse.org/reference/read_delim.html
  ```
  Then write `` [`read_csv()`](https://readr.tidyverse.org/reference/read_delim.html) ``. Code blocks in slide decks get this automatically with `code-link: true`.

- an object explained in the text, away from its code, can link to the line that makes it: ``[`labels`](#labels)`` jumps to `labels <-`, and ``[`vcov`](#vcov)`` to the argument `vcov = …`

### Code

- results stay as R prints them (no `df-print: kable`): it looks more analytical
- code in posts: at most 60 characters per line, which fits the text column; longer lines wrap ✓
- readers copy the code, so it is a template: the standard way in the field, no clever helpers (`fixest::feols(y ~ x | country)`, not a function that builds the fixed-effects row)
  - `pkg::fun()` inside functions, as in R packages; named arguments where the call isn't obvious (`models = list(…)`)
  - regression models are `lm_simple`, `lm_fe`, `lm_controls`; a cleaned dataset gets a new name instead of overwriting the old one
  - a short comment on lines a beginner can't guess, such as `options()` or what the names in a vector do
- table titles, on the site and in LaTeX: on the left, only the number in bold (**Table 1.** Education and Trust in Politicians)
- labels for tables and figures: outcome first, then the main variable, with hyphens (`trust-education`)
- LaTeX in posts always names its file: ` ```{.latex filename="main.tex"} ` in a `.qmd`; in a `.md`, a bold line `**main.tex**` right before the block. R code only when readers save it as a file: `#| filename: "R/utils/regression_table.R"`
- commands for the terminal go in a ` ```bash ` block, never in R code. The site adds a bar that says "Terminal", because learners mix it up with the R console. In the text, say where to type when it could be either: "in the terminal", "in the R console"

### Before publishing

- the owner has read it through; `draft: true` is gone, and `date` is the day it goes online
- `description`, tags, and a share image ([below](#share-images))
- no planning notes in `<!-- -->`: they end up in the source of the page ✓. Notes to keep go in the frontmatter behind `#`, or in `docs/research/`
- every table column has a header; the browser tests fail on an empty one
- every link opens, and what the post claims was tested, with the script or notes linked or kept
- `pnpm verify --full`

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
| UI icons | Share menu, copy button on code and palette colours, ✓ after copying | [Phosphor](https://phosphoricons.com), regular weight, in [icons.ts](../src/lib/icons.ts); add a path there |
| heart | footer | Phosphor, filled, inline in [Base.astro](../src/layouts/Base.astro) |
| half-filled disc | light/dark switch | own drawing, [ThemeToggle.astro](../src/components/ThemeToggle.astro) |
| envelope | home page | own drawing, [SocialIcons.astro](../src/components/SocialIcons.astro) |
| brand logos, one colour | social icons, GitHub on project cards (repos and `github.io` sites) and before links to a repo in posts, `/stack/` | Simple Icons: paths in [consts.ts](../src/consts.ts), the `simple-icons` package on `/stack/` |
| brand logos, in colour | `/stack/`, `{R}`, `{Python}`, `{uv}`, `{Quarto}`, `{Docker}`, `{Overleaf}`, `{HTML}`, and `{PDF}` in posts | `src/assets/stack/`, downloaded by `pnpm logos`; the one for PDF is a Phosphor icon in red |
| hex stickers | `{readr}` in posts, under post titles, share images | `src/assets/hex/<name>.webp`, downloaded by `pnpm hexes`; packages without one are listed in `none.json` there |
| callout icons | callouts in posts | Lucide, built into `rehype-callouts` |
| ↗ to other sites, ° to other posts | after links; ↗ also on project cards and reports | own SVG signs in [prose.css](../src/styles/prose.css) (`--sign`); the character ↗ on cards |
| → ↓ | home page links, steps in drawings and hex chains | characters in the text font |

- UI icons are 16 px and `--color-muted`, or the colour of their text; an icon has a text label or an `aria-label`
- colour comes only from logos and hexes, never from UI icons

## Share images

Every published post gets a title card ✓ (`shareImage: ./share.png`); without one, link previews show the headshot. Copy `scripts/covers/posts/import-data-r.html`, change the title and hexes, and run `pnpm cover posts/<slug>`. Something without a hex sticker gets a tile like `duckdb.svg` there. Hexes only for posts about R packages; other posts get a drawing of their own point, such as the stack of manuals in `latex-manuals.html` (white pages with the shared shadow, one accent colour). Posts in the archive don't need a card.

## Project covers

- Titles of R packages have braces, as in posts: `title: "{papertable}"`. Without the quotes, the build fails.
- Screenshots where the project has a site worth showing (16:10, 2880×1800): `pnpm shot <slug> <url>` (1440×900 at 2×, light mode).
- Otherwise a made cover: `scripts/covers/<slug>.html`, rendered with `pnpm cover <slug>` to `content/projects/images/<slug>.png` (headless Chrome).
- Every made cover links `scripts/covers/cover.css` and uses its tokens: background `#f5f4f2` (same as the Fun covers), white tiles with the shared shadow, Source Sans 3 for the name, `.line` bars for abstract text. Don't hard-code new colours there; add a token if one is missing.
- Give each made cover one colour accent from the tokens (`--cover-red`, `-orange`, `-green`, `-blue`) or the project's brand colour, so they don't look grey. Agent skills get a muted "skill" suffix after the name. R packages get a hex sticker with an R-blue rim (`--cover-r-blue`) and `{name}` with muted braces (example: `scripts/covers/cput.html`).
- Example: `scripts/covers/zotero-quick-highlight.html`.
