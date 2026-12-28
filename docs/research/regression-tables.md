# Regression tables from lm()

What is the simplest current way to get a regression table from R into a LaTeX paper and onto a website, without editing it by hand? Checked on 2026-12-28. The LaTeX route is tested with [test-regression-tables.R](../../scripts/test-regression-tables.R); the function is [tables.R](../../content/writing/regression-tables-r/tables.R).

**Short answer:** {modelsummary} makes the table, {tinytable} (its default backend) styles and saves it, and the paper reads the file with `\input{}`. One small function holds the style.

## Packages

Versions on CRAN and downloads in the last month (cranlogs):

| Package | Version | Released | Downloads |
| --- | --- | --- | --- |
| modelsummary | 2.6.0 | 2026-02-13 | 30,463 |
| tinytable | 0.20.0 | 2026-12-19 | 48,844 |
| fixest | 0.14.2 | 2026-06-26 | 47,608 |
| texreg | 1.40 | 2026-08-25 | 14,968 |
| stargazer | 5.2.3 | 2022-03-04 | 34,505 |

## Rules

- **APSA**, [Style Manual, December 2023 revision](https://connect.apsanet.org/stylemanual/wp-content/uploads/sites/43/2023/12/Style-Manual-for-Political-Science-December-2023-Revision.pdf), pp. 58–60 (read in the PDF):
  - readable without the text; avoid extreme width; empty cells blank, em dash, or ellipsis
  - title in headline capitals; column heads and row names in sentence case; "table 1" in lowercase in the text
  - order below the table: source, general note, specific notes, significance
  - *Source:* and *Note:* in italics; italic *N* for the total, *n* for a part
  - stars in order of significance (e.g., .05, .01, .001), or p-values in a separate column, also when standard errors are shown
- **APSR**, [Preparing your materials](https://www.cambridge.org/core/journals/american-political-science-review/information/author-instructions/preparing-your-materials): no rule on stars or standard errors found. The journal reruns the code of accepted papers.
- **AJPS**, [Manuscript preparation](https://ajps.org/guidelines-for-manuscripts/manuscript-preparation/): publication waits for a successful check of the code. From a search excerpt.
- **American Sociological Review**, [guidelines](https://www.sagepub.com/docs/default-source/msg/submission-guidelines_-american-sociological-review_-sage-journals.pdf?sfvrsn=d711cd18_3): .05, .01, .001, and whether tests are one- or two-tailed. From a search excerpt.
- **APA 7:** exact p-values, confidence intervals allowed, no vertical lines. Only from secondary guides: check in the manual before publishing.
- **Controls:** [Westreich and Greenland 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3626058/) ("Table 2 fallacy") suggest showing the main variable and naming controls in a note. From a search excerpt.

## What the test showed

- The preamble needs only `tabularray` and its `siunitx` library, plus the T1 font encoding with pdfLaTeX. Without T1, "p < .05" prints as "p ¡ .05". LuaLaTeX needs no encoding. T1 alone gives bitmap (Type 3) fonts with TinyTeX; `lmodern` fixes that.
- `\label` before `\caption` makes `\ref` print the section number.
- `modelsummary()` does not escape `%` in notes. "95% CI" then comments out the rest of the line, and LaTeX stops with "File ended while scanning use of \environment talltblr". `format_tt(escape = TRUE)` fixes it.
- In a Quarto PDF, modelsummary knows the target is LaTeX, wraps numbers in `\num{}`, and escapes by itself. Together with `format_tt(escape = TRUE)` the table then prints "\num{-5.34}". So `reg_table()` sets `escape = FALSE` and `modelsummary_format_numeric_latex = "plain"`, and only tinytable escapes.
- One Quarto file gives HTML and PDF (LuaLaTeX and pdfLaTeX) with the caption, the number, and `@tbl-` references. No preamble needed: tinytable adds it.
- With `stars = c(...)` alone, the star note comes first, which is the wrong order for APSA. With `estimate = "{estimate}{stars}"`, modelsummary writes no star note, and the function adds its own at the end.
- `gof_map` also filters the rows of `gof_function`: they need an entry there.
- `align = "d"` (decimal alignment) fails in LaTeX on rows with text, such as "Yes" and "No". Columns are centred for now, and negative numbers keep a hyphen instead of a minus.
- `theme_latex(environment = "tabular")` gives a plain `tabular`, but drops the rules and the notes.
- `feols(trust ~ education | cntry)` from fixest gives the same estimate and clustered standard error as `lm()` with `cntry`, to four decimals, and modelsummary adds the fixed-effects row by itself.

## On this site

tinytable's HTML is indented, so Astro's Markdown shows it as a code block, and it loads CSS and JavaScript from jsdelivr.net. The post's setup chunk keeps only the bare `<table>`; the look is `.regression` in [prose.css](../../src/styles/prose.css).

## Docs for agents

- No `llms.txt` for modelsummary or tinytable (404 on 2026-12-28). marginaleffects and Quarto have one.
- The `r-btw` server reads the help pages of the installed versions.
- TinyTeX installs no LaTeX manuals (`tlmgr option docfiles` is 0), and `texdoc` is missing.
