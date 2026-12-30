# Regression tables from lm()

What is the simplest current way to get a regression table from R into a LaTeX paper and onto a website, without editing it by hand? Checked on 2026-12-28, typography on 2026-12-29. The LaTeX route is tested with [test-regression-tables.R](../../scripts/test-regression-tables.R); the function is [regression_table.R](../../content/writing/regression-tables-r/regression_table.R).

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

- The table needs only `tabularray` and its `siunitx` library.
- `format_tt(markdown = TRUE)` needs {litedown}. It writes `<` as `\textless{}`, so "p < .05" is right in pdfLaTeX without T1 too (before, it printed as "p ¡ .05"). Labels such as `Income ($1,000)`, `Share in % (a_b_c)`, `Age * woman`, and `Q&A #1` come out right in LuaLaTeX, HTML, and a Quarto PDF. Raw HTML in a label, such as `<b>`, disappears in LaTeX.
- The star line starts with `*`, so its stars are written as `\\*`.
- A minus as U+2212 stops pdfLaTeX with an error, and if it runs on, the PDF has no sign at all. `\DeclareUnicodeCharacter{2212}{\ensuremath{-}}` fixes it.
- Table in Source Sans 3 (tried, too much for the post): `\usepackage{sourcesans}`, `\AddToHook{env/talltblr/begin}{\sffamily}`, and `font=sf` for `caption`. The package changes only the sans serif font. It loads T1, which gives bitmap (Type 3) fonts for the text with pdfLaTeX; `lmodern` fixes that, but has to come before `sourcesans`, or it takes the font of the table back.
- arXiv: LuaLaTeX was only being considered in [November 2025](https://blog.arxiv.org/2025/11/05/attention-authors-updates-for-bib-file-processing-and-tex-in-arxiv-submissions). From a search excerpt.
- `\label` before `\caption` makes `\ref` print the section number.
- `modelsummary()` does not escape `%` in notes. "95% CI" then comments out the rest of the line, and LaTeX stops with "File ended while scanning use of \environment talltblr". `format_tt()` fixes it, with `escape = TRUE` or `markdown = TRUE`.
- In a Quarto PDF, modelsummary knows the target is LaTeX, wraps numbers in `\num{}`, and escapes by itself. Together with `format_tt(escape = TRUE)` the table then prints "\num{-5.34}". So `regression_table()` sets `escape = FALSE` and `modelsummary_format_numeric_latex = "plain"`, and only tinytable escapes (since 2026-12-29 through `markdown = TRUE`).
- One Quarto file gives HTML and PDF (LuaLaTeX and pdfLaTeX) with the caption, the number, and `@tbl-` references. No preamble needed: tinytable adds it.
- With `stars = c(...)` alone, the star note comes first, which is the wrong order for APSA. With `estimate = "{estimate}{stars}"`, modelsummary writes no star note, and the function adds its own at the end.
- `gof_map` also filters the rows of `gof_function`: they need an entry there. `regression_table()` writes it from `rows`.
- `coef_map` skips names that are in no model, without a warning: one `labels` works for all tables, but a typo goes unnoticed.
- `save_tt()` does not create the folder.
- `modelsummary_format_numeric_latex = "plain"` only matters in a Quarto PDF: without it, `format_tt(escape = TRUE)` prints `\num{0.066}` as text. A `.tex` file from `save_tt()` is the same with and without it.
- `align = "d"` (decimal alignment) fails in LaTeX on rows with text, such as "Yes" and "No". Columns are centred for now.
- `fn` in two `format_tt()` calls on the same cells: the later one starts from the original values, so the first is lost. `replace` works in the same call as `markdown`.
- `theme_latex(environment = "tabular")` gives a plain `tabular`, but drops the rules and the notes.
- `feols(trust ~ education | cntry)` from fixest gives the same estimates, clustered standard errors, N, and R² as `lm()` with `cntry` in all models, and modelsummary adds the row `FE: cntry` by itself (X or blank). Both kinds of model can be in one table. The post first used `lm()` with a helper that searched the formula for `cntry` and wrote "Yes" or "No": dropped, because it was hacky and readers would copy it.
- fixest 0.13.0 changed the default standard errors to iid; before, they were clustered when a model had fixed effects ([news](https://lrberge.github.io/fixest/news/index.html)).

## On this site

tinytable's HTML is indented, so Astro's Markdown shows it as a code block, and it loads CSS and JavaScript from jsdelivr.net. The post's setup chunk keeps only the bare `<table>`; the look is `.regression` in [prose.css](../../src/styles/prose.css).

## Facts behind the example

- Political interest is not a control: it is arguably a result of education (post-treatment). With it, the education coefficient falls from 0.040 to 0.008; age and gender alone leave it at 0.040.
- Unweighted and with `anweight`, education is 0.066 and 0.040 in the first model, 0.038 and 0.039 within countries.
- Overleaf: Git, GitHub, and Dropbox need a paid plan; GitHub does not sync by itself; new projects use the latest TeX Live, old ones keep theirs ([premium features](https://docs.overleaf.com/getting-started/free-and-premium-plans/premium-features), [GitHub](https://docs.overleaf.com/integrations-and-add-ons/git-integration-and-github-synchronization/github), [TeX Live](https://docs.overleaf.com/troubleshooting-and-support/tex-live), read 2026-12-28).
- AJPS and APSR both check before publication that the code reproduces the results ([AJPS](https://ajps.org/ajps-verification-policy/), [APSR](https://www.cambridge.org/core/journals/american-political-science-review/information/author-instructions/preparing-your-materials), read 2026-12-28). The ASR rule could not be checked at the source, so it is not in the post.

## For another time: standard errors

Too long for the post, maybe a post of its own: which standard errors, and when. The options of `vcov` in `modelsummary()`, from the help page of version 2.6.0. Tried on a small `lm()`: everything down to "Time series", `"bootstrap"`, and `"outer-product"`. `"panel-corrected"` stopped because it also needs `cluster`. The rest is only from the help page:

| Kind | `vcov =` |
| --- | --- |
| Default of the model | `"classical"` = `"iid"` = `"constant"` |
| Robust (heteroskedasticity) | `"HC0"`, `"HC1"` = `"stata"`, `"HC2"`, `"HC3"` = `"robust"`, `"HC4"`, `"HC4m"`, `"HC5"` |
| Clustered | a formula: `~cntry` |
| Time series | `"HAC"`, `"NeweyWest"`, `"Andrews"`, `"weave"` |
| Panels | `"panel-corrected"`, needs `cluster` |
| Bootstrap | `"bootstrap"` = `"BS"`, `"residual"`, `"xy"`, `"wild"`, `"mammen"`, `"webb"` |
| Other | `"outer-product"`, a function, a matrix, or one of them per model in a list |

Most are computed by {sandwich}, which modelsummary only suggests, so it has to be installed. The kinds are our grouping, not the help page's.

## For another time: APA style

Left out of the post, because the switch made `regression_table()` too complicated for a guide. It worked in HTML, pdfLaTeX, and LuaLaTeX. An argument `apa = FALSE`, and in `modelsummary()`:

```r
estimate = if (apa) "estimate" else "{estimate}{stars}",
statistic = if (apa) c("conf.int", "p.value") else "std.error",
stars = if (apa) FALSE else c("*" = .05, "**" = .01, "***" = .001),
notes = as.list(c(note, if (!apa) stars_note)),
fmt = fmt_decimal(digits = digits, pdigits = 3),
```

The note then needs "95% CI in brackets, p in parentheses." First check APA's rules in the manual itself. A second function, `regression_table_apa()`, may be easier to read than the switch.

## Docs for agents

- No `llms.txt` for modelsummary or tinytable (404 on 2026-12-28). marginaleffects and Quarto have one.
- The `r-btw` server reads the help pages of the installed versions.
- TinyTeX installs no LaTeX manuals (`tlmgr option docfiles` is 0), and `texdoc` is missing.
