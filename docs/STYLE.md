# STYLE

## Writing

`pnpm lint:prose` checks the rules marked with ✓; Oxford commas and package names are warnings, because the script can be wrong. To allow a case, put `<!-- lint-ignore <rule> -->` on the line above.

- use Oxford comma ✓
- title case for short titles: "Research Stack", "Getting Data into R"
- no full stop at the end of subtitles (`description`) ✓
- tags come from `src/tags.json`; add a new one there first ✓
- code in posts: at most 60 characters per line, which fits the text column; longer lines wrap ✓
- R code in text follows the [tidyverse style guide](https://style.tidyverse.org/documentation.html):
  - ✓ packages in braces, every time: `{readr}`. No code font and no "the {readr} package". The site links it to the package's website and mutes the braces; add new packages to `src/r-packages.json`, and their hex sticker to `src/assets/hex/<name>.webp` for the mini hex.
  - package names keep their own spelling, lowercase at the start of a sentence too
  - functions with parentheses, in code font: `` `read_csv()` ``; arguments, values, and file names in code font as well
  - `{tidyverse}` too, without "the"; "base R" is plain words
- ✓ Link R functions in text to their help page at every mention, not only the first. Code blocks and headings stay plain. Get the URL from downlit rather than guessing it, since many functions live on a page named after another one (`read_csv()` is on readr's `read_delim` page):
  ```sh
  Rscript -e 'downlit::autolink_url("readr::read_csv()")'
  # https://readr.tidyverse.org/reference/read_delim.html
  ```
  Then write `` [`read_csv()`](https://readr.tidyverse.org/reference/read_delim.html) ``. Code blocks in slide decks get this automatically with `code-link: true`.

## Share images

A post shows the headshot in link previews unless it sets `shareImage: ./share.png`. Copy `scripts/covers/posts/import-data-r.html`, change the title and hexes, and run `pnpm cover posts/<slug>`.

## Project covers

- Screenshots where the project has a site worth showing (16:10, 2880×1800): `pnpm shot <slug> <url>` (1440×900 at 2×, light mode).
- Otherwise a made cover: `scripts/covers/<slug>.html`, rendered with `pnpm cover <slug>` to `content/projects/images/<slug>.png` (headless Chrome).
- Every made cover links `scripts/covers/cover.css` and uses its tokens: background `#f5f4f2` (same as the Fun covers), white tiles with the shared shadow, Source Sans 3 for the name, `.line` bars for abstract text. Don't hard-code new colours there; add a token if one is missing.
- Give each made cover one colour accent from the tokens (`--cover-red`, `-orange`, `-green`, `-blue`) or the project's brand colour, so they don't look grey. Agent skills get a muted "skill" suffix after the name. R packages get a hex sticker with an R-blue rim (`--cover-r-blue`) and `{name}` with muted braces (example: `scripts/covers/cput.html`).
- Example: `scripts/covers/zotero-quick-highlight.html`.
