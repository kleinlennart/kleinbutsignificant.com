---
title: From Model to Regression Table
date: 2026-12-28T21:28Z
updated: '2026-12-30'
description: >-
  How to turn regression models into clean tables for a LaTeX paper and a
  website, straight from R and without editing by hand
shareImage: ./share.png
tags:
  - R
  - LaTeX
  - Quarto
  - packages
  - regression
  - surveys
  - political science
  - guide
showToc: true
crossref:
  title-delim: .
  tbl-prefix: table
---


A regression table in your paper should come straight from the model. When the data change, or a reviewer asks for another control variable, you run the script again. Nobody copies or edits a number by hand.

<figure class="steps" role="img" aria-label="Four steps: data on people, a model with a rising line, a regression table, and the same table in a paper and on a website. The main effect is blue in each step.">
<div class="step"><svg viewBox="19 12 100 100" aria-hidden="true"><g class="ink" transform="translate(28 24)"><circle cx="0" cy="0" r="5.2"/><path d="M-9 17.5a9 9 0 0 1 18 0Z"/></g><g class="ink" transform="translate(60 24)"><circle cx="0" cy="0" r="5.2"/><path d="M-9 17.5a9 9 0 0 1 18 0Z"/></g><g class="gone" transform="translate(92 24)"><circle cx="0" cy="0" r="5.2"/><path d="M-9 17.5a9 9 0 0 1 18 0Z"/></g><g class="ink" transform="translate(28 55)"><circle cx="0" cy="0" r="5.2"/><path d="M-9 17.5a9 9 0 0 1 18 0Z"/></g><g class="ink" transform="translate(60 55)"><circle cx="0" cy="0" r="5.2"/><path d="M-9 17.5a9 9 0 0 1 18 0Z"/></g><g class="ink" transform="translate(92 55)"><circle cx="0" cy="0" r="5.2"/><path d="M-9 17.5a9 9 0 0 1 18 0Z"/></g><g class="gone" transform="translate(28 86)"><circle cx="0" cy="0" r="5.2"/><path d="M-9 17.5a9 9 0 0 1 18 0Z"/></g><g class="ink" transform="translate(60 86)"><circle cx="0" cy="0" r="5.2"/><path d="M-9 17.5a9 9 0 0 1 18 0Z"/></g><g class="ink" transform="translate(92 86)"><circle cx="0" cy="0" r="5.2"/><path d="M-9 17.5a9 9 0 0 1 18 0Z"/></g></svg><p><strong>Data</strong><span>one clean data set for every model</span></p></div>
<div class="step"><svg viewBox="17.3 12 100 100" aria-hidden="true"><path class="axis" d="M18 16V104H108"/><circle class="dot" cx="31" cy="74" r="3"/><circle class="dot" cx="39" cy="96" r="3"/><circle class="dot" cx="47" cy="64" r="3"/><circle class="dot" cx="54" cy="84" r="3"/><circle class="dot" cx="60" cy="45" r="3"/><circle class="dot" cx="69" cy="75" r="3"/><circle class="dot" cx="77" cy="44" r="3"/><circle class="dot" cx="83" cy="66" r="3"/><circle class="dot" cx="92" cy="27" r="3"/><circle class="dot" cx="100" cy="52" r="3"/><path class="hot-line" d="M25 91L104 36"/></svg><p><strong>Model</strong><span>start simple, then add controls</span></p></div>
<div class="step"><svg viewBox="18.3 12 100 100" aria-hidden="true"><g transform="translate(19 18) scale(1)"><path class="rule" d="M0 0H82"/><rect class="line" x="40" y="6" width="12" height="4.4" rx="2.2"/><rect class="line" x="64" y="6" width="12" height="4.4" rx="2.2"/><path class="rule" d="M0 16H82"/><rect class="inkbar" x="0" y="23" width="28" height="4.4" rx="2.2"/><rect class="hot" x="38" y="23" width="14" height="4.4" rx="2.2"/><rect class="hot" x="62" y="23" width="14" height="4.4" rx="2.2"/><text class="star" x="53" y="31">*</text><text class="star" x="77" y="31">*</text><rect class="line" x="0" y="34" width="20" height="4.4" rx="2.2"/><rect class="line" x="64" y="34" width="12" height="4.4" rx="2.2"/><rect class="line" x="0" y="45" width="25" height="4.4" rx="2.2"/><rect class="line" x="64" y="45" width="12" height="4.4" rx="2.2"/><path class="rule" d="M0 56H82"/><rect class="line" x="0" y="63" width="10" height="4.4" rx="2.2"/><rect class="line" x="38" y="63" width="14" height="4.4" rx="2.2"/><rect class="line" x="62" y="63" width="14" height="4.4" rx="2.2"/><path class="rule" d="M0 74H82"/><rect class="faint" x="0" y="80" width="46" height="4.4" rx="2.2"/></g></svg><p><strong>Table</strong><span>one function, one style</span></p></div>
<div class="step"><svg viewBox="11.4 12 100 100" aria-hidden="true"><g><rect class="page" x="42" y="14" width="62" height="58" rx="4"/><path class="rule-thin" d="M42 24H104"/><circle class="mac-red" cx="48" cy="19" r="1.8"/><circle class="mac-yellow" cx="53" cy="19" r="1.8"/><circle class="mac-green" cx="58" cy="19" r="1.8"/><rect class="line" x="79" y="31" width="18" height="3.2" rx="1.6"/><rect class="line" x="79" y="38" width="12" height="3.2" rx="1.6"/><rect class="line" x="79" y="45" width="16" height="3.2" rx="1.6"/></g><g><path class="page" d="M14 28H61L74 41V108a2 2 0 0 1-2 2H14a2 2 0 0 1-2-2V30a2 2 0 0 1 2-2Z"/><path class="fold" d="M61 28V39a2 2 0 0 0 2 2H74Z"/><rect class="inkbar" x="20" y="36" width="34" height="3.2" rx="1.6"/><rect class="line" x="20" y="43" width="46" height="3.2" rx="1.6"/><rect class="line" x="20" y="48.5" width="40" height="3.2" rx="1.6"/><g transform="translate(21.5 57) scale(0.52)"><path class="rule" d="M0 0H82"/><rect class="line" x="40" y="6" width="12" height="4.4" rx="2.2"/><rect class="line" x="64" y="6" width="12" height="4.4" rx="2.2"/><path class="rule" d="M0 16H82"/><rect class="inkbar" x="0" y="23" width="28" height="4.4" rx="2.2"/><rect class="hot" x="38" y="23" width="14" height="4.4" rx="2.2"/><rect class="hot" x="62" y="23" width="14" height="4.4" rx="2.2"/><rect class="line" x="0" y="34" width="20" height="4.4" rx="2.2"/><rect class="line" x="64" y="34" width="12" height="4.4" rx="2.2"/><rect class="line" x="0" y="45" width="25" height="4.4" rx="2.2"/><rect class="line" x="64" y="45" width="12" height="4.4" rx="2.2"/><path class="rule" d="M0 56H82"/><rect class="line" x="0" y="63" width="10" height="4.4" rx="2.2"/><rect class="line" x="38" y="63" width="14" height="4.4" rx="2.2"/><rect class="line" x="62" y="63" width="14" height="4.4" rx="2.2"/><path class="rule" d="M0 74H82"/><rect class="faint" x="0" y="80" width="46" height="4.4" rx="2.2"/></g><rect class="line" x="20" y="103" width="30" height="3.2" rx="1.6"/></g><rect class="html" x="77" y="56" width="34" height="14" rx="3"/><text class="label" x="94.2" y="66.2">HTML</text><rect class="pdf" x="52" y="94" width="29" height="14" rx="3"/><text class="label" x="66.5" y="104.2">PDF</text></svg><p><strong>Paper</strong><span>in LaTeX or online, nothing typed by hand</span></p></div>
</figure>

This takes two packages and one short function: {modelsummary} turns models into a table, and {tinytable} styles and saves it. The function keeps your style in one place, so every table in the paper looks the same.

If you don't want to write the function yourself, use {papertable}: it does [the same and more](#the-same-as-a-package).

This is how they fit together:

<figure class="chain">
<section class="chain-step">

![](../../../src/assets/stack/r.webp)

**base R**  
[`lm()`](https://rdrr.io/r/stats/lm.html)  
**fixest**  
[`feols()`](https://lrberge.github.io/fixest/reference/feols.html)  
fit the model

</section>
<section class="chain-box">
<!-- lint-ignore function-link -->

**`regression_table()`** the one function you write

<section class="chain-step">

<span class="chain-hex">modelsummary</span>

**modelsummary**  
[`modelsummary()`](https://modelsummary.com/man/modelsummary.html)  
puts the numbers in a table

</section>
<section class="chain-step">

![](../../../src/assets/hex/tinytable.webp)

**tinytable**  
[`format_tt()`](https://vincentarelbundock.github.io/tinytable/man/format_tt.html)  
gets it ready to print

</section>
<section class="chain-base">

the numbers come from {easystats}:

![](../../../src/assets/hex/parameters.webp) **parameters**  
coefficients

![](../../../src/assets/hex/performance.webp) **performance**  
model fit

</section>
</section>
<section class="chain-out">
<section class="chain-step">

![](../../../src/assets/hex/latex.webp)

**LaTeX**  
[`save_tt()`](https://vincentarelbundock.github.io/tinytable/man/save_tt.html)  
`\input{}`

</section>
<section class="chain-step">

![](../../../src/assets/hex/quarto.webp)

**Quarto**  
print it in a chunk

</section>
</section>
</figure>

## One simple model

Does education go with trust in politicians? The European Social Survey \[-@ess2026\] asks people in <span class="num">30</span> countries how much they trust politicians, from 0 to 10.

<details>
<summary>
The data step: read the survey and recode five variables
</summary>

``` r
library(tidyverse)

ess <- haven::read_sav(
  here::here("data/ess/ESS11e04_3.sav"),
  col_select = c(cntry, trstplt, eduyrs, agea, gndr)
) |>
  haven::zap_labels() |>
  transmute(
    cntry,
    trust = trstplt,
    education = eduyrs,
    age = agea / 10,
    woman = as.numeric(gndr == 2)
  )
```

</details>

Start with one dataset for all models. It keeps only people who answered every question you will use:

``` r
model_dat <- ess |>
  select(trust, education, age, woman, cntry) |>
  drop_na()
```

Without this step, [`lm()`](https://rdrr.io/r/stats/lm.html) drops missing values model by model, and the columns of your table describe different people. Here, <span class="num">48,147</span> of <span class="num">50,116</span> people remain. Report both numbers in the paper.

The first model[^1] has one predictor:

``` r
lm_simple <- lm(trust ~ education, data = model_dat)
lm_simple
```

    Call:
    lm(formula = trust ~ education, data = model_dat)

    Coefficients:
    (Intercept)    education  
        2.65158      0.06608  

Base R prints only the two coefficients. [`summary()`](https://rdrr.io/r/base/summary.html) has the rest:

``` r
summary(lm_simple)
```

    Call:
    lm(formula = trust ~ education, data = model_dat)

    Residuals:
        Min      1Q  Median      3Q     Max 
    -5.9555 -2.1802  0.0268  1.7537  7.3484 

    Coefficients:
                Estimate Std. Error t value Pr(>|t|)    
    (Intercept) 2.651578   0.038979   68.03   <2e-16 ***
    education   0.066079   0.002812   23.50   <2e-16 ***
    ---
    Signif. codes:  
    0 '***' 0.001 '**' 0.01 '*' 0.05 '.' 0.1 ' ' 1

    Residual standard error: 2.474 on 48145 degrees of freedom
    Multiple R-squared:  0.01134,   Adjusted R-squared:  0.01132 
    F-statistic: 552.3 on 1 and 48145 DF,  p-value: < 2.2e-16

Everything is there, but you would have to copy it by hand. {modelsummary} makes a table from the same model:

``` r
modelsummary::modelsummary(lm_simple)
```

<div id="tbl-plain">

<table class="regression" data-quarto-disable-processing="true" data-quarto-disable-processing='true'>
<thead>
<tr>
<td></td>
<th align="center">(1)</th>
</tr>
</thead>
<tbody>
<tr><td>(Intercept)</td><td align="center">2.652</td></tr>
<tr><td></td><td align="center">(0.039)</td></tr>
<tr><td>education</td><td align="center">0.066</td></tr>
<tr class="rule"><td></td><td align="center">(0.003)</td></tr>
<tr><td>Num.Obs.</td><td align="center">48147</td></tr>
<tr><td>R2</td><td align="center">0.011</td></tr>
<tr><td>R2 Adj.</td><td align="center">0.011</td></tr>
<tr><td>AIC</td><td align="center">223851.2</td></tr>
<tr><td>BIC</td><td align="center">223877.6</td></tr>
<tr><td>Log.Lik.</td><td align="center">-111922.613</td></tr>
<tr class="rule"><td>RMSE</td><td align="center">2.47</td></tr>
</tbody>
</table>

Table 1. The Default Table
</div>

This works, but it is not ready for a paper. The names come from the data, there are more fit statistics than anyone reads, and there is no note.

## What journals ask for

In political science, the usual reference is the [APSA Style Manual](https://connect.apsanet.org/stylemanual/wp-content/uploads/sites/43/2023/12/Style-Manual-for-Political-Science-December-2023-Revision.pdf). Its main rules for tables (pp. 58--60):

- the table makes sense without the text
- the title goes on top, as "Table 1. Title in Headline Capitals". In the text, it is "table 1"
- row names are words, not variable names, in sentence case
- below the table come the source, then the note, then the significance levels
- stars stand for .05, .01, and .001, or p-values get their own column

Check the journal's own guidelines as well. Stars, notes, and their order go into the function, so you set them only once.[^2]

## One function for every table

**R/utils/regression_table.R**

``` r
# For PDFs from Quarto: write 0.066, not \num{0.066}.
# format_tt() below would print the \num{} as text
options(modelsummary_format_numeric_latex = "plain")

# One style for every regression table in the project
regression_table <- function(
  models,
  labels,
  note,
  rows = NULL,
  digits = 3,
  ...
) {
  # In Markdown, *p* is italic and \\* is a plain star
  stars_note <- paste(
    "\\* *p* < .05; \\*\\* *p* < .01;",
    "\\*\\*\\* *p* < .001 (two-tailed)"
  )
  # Below the coefficients, only rows named here appear
  extra_rows <- purrr::imap(rows, \(label, name) {
    list(raw = name, clean = label, fmt = NULL)
  })
  fit_rows <- list(
    list(raw = "nobs", clean = "*N*", fmt = scales::comma),
    list(raw = "r.squared", clean = "R²", fmt = 2)
  )

  modelsummary::modelsummary(
    models = models,
    coef_map = labels,
    estimate = "{estimate}{stars}",
    stars = c("*" = .05, "**" = .01, "***" = .001),
    notes = as.list(c(note, stars_note)),
    fmt = scales::label_comma(
      accuracy = 10^-digits,
      style_negative = "minus" # a real minus, not a hyphen
    ),
    gof_map = c(unname(extra_rows), fit_rows),
    escape = FALSE, # left to format_tt()
    output = "tinytable",
    ...
  ) |>
    tinytable::format_tt(
      replace = list("Yes" = "X"), # fixed effects
      markdown = TRUE # also escapes %, _, < and so on
    )
}
```

The function is a tool, not a step of the analysis, so it doesn't belong between the numbered scripts. Give it its own file in `R/utils/`, named after the function:

``` text
my-paper/
├── my-paper.Rproj
├── data/
├── R/
│   ├── 01-import.R             # the data step
│   ├── 02-tables.R             # models and tables
│   └── utils/
│       └── regression_table.R  # the function
├── tables/                     # made by 02-tables.R
│   └── trust-education.tex
├── sections/
│   └── 03-results.tex
└── main.tex
```

What goes into `data/` is in [Getting Data into R](../import-data-r/). Load the function at the top of `02-tables.R`:

``` r
source(here::here("R/utils/regression_table.R"))
```

Then make the first table:

``` r
# Name in the model = name in the table, in row order
labels <- c(
  education = "Education (years)",
  age = "Age (decades)",
  woman = "Woman"
)
ess_source <-
  "*Source:* European Social Survey, round 11."

regression_table(
  models = list("(1)" = lm_simple), # column title = model
  labels = labels,
  note = c(
    ess_source,
    "*Note:* OLS. Robust standard errors (HC2)."
  ),
  vcov = "HC2"
)
```

<div id="tbl-simple">

<table class="regression" data-quarto-disable-processing="true" data-quarto-disable-processing='true'>
<thead>
<tr>
<td></td>
<th align="center">(1)</th>
</tr>
</thead>
<tfoot><tr><td colspan='2'><em>Source:</em> European Social Survey, round 11.</td></tr>
<tr><td colspan='2'><em>Note:</em> OLS. Robust standard errors (HC2).</td></tr>
<tr><td colspan='2'>* <em>p</em> &lt; .05; ** <em>p</em> &lt; .01; *** <em>p</em> &lt; .001 (two-tailed)</td></tr></tfoot>
<tbody>
<tr><td>Education (years)</td><td align="center">0.066***</td></tr>
<tr class="rule"><td></td><td align="center">(0.003)</td></tr>
<tr><td><em>N</em></td><td align="center">48,147</td></tr>
<tr class="rule"><td>R²</td><td align="center">0.01</td></tr>
</tbody>
</table>

Table 2. Education and Trust in Politicians
</div>

[`labels`](#labels) does three things: it names the rows, sorts them, and decides which ones appear. You can use the same [`labels`](#labels) for every table, because names that are not in a model are skipped. A typo is skipped too, without a warning, so check that every row is there.

The notes are Markdown: `*Source:*` prints in italics, as APSA asks. This needs {litedown} installed.

[`vcov`](#vcov) changes the standard errors without fitting the model again.[^3] Like everything else you add, it goes straight to [`modelsummary()`](https://modelsummary.com/man/modelsummary.html).

## Fixed effects

Trust differs a lot between countries, so the next model compares people within the same country. {fixest} is made for this. The fixed effects go after the `|`:

``` r
lm_fe <- fixest::feols(
  trust ~ education | cntry,
  data = model_dat
)
```

You could also add `cntry` as a predictor in [`lm()`](https://rdrr.io/r/stats/lm.html). The result is the same, but you get <span class="num">29</span> more coefficients that nobody wants to read. [`feols()`](https://lrberge.github.io/fixest/reference/feols.html) leaves them out and stays [fast](https://arxiv.org/abs/2601.21749) with thousands of them.[^4]

{modelsummary} also sees which fixed effects are in the model and calls them `FE: cntry`. In the table, you only give that row a better name, with `rows`. For country and year, write `| cntry + year` in the model and add `FE: year` to `rows`.

## Several models side by side

``` r
lm_controls <- fixest::feols(
  trust ~ education + age + woman | cntry,
  data = model_dat
)

models <- list(
  "(1)" = lm_simple,
  "(2)" = lm_fe,
  "(3)" = lm_controls
)

trust_table <- regression_table(
  models = models,
  labels = labels,
  note = c(
    ess_source,
    "*Note:* OLS. Standard errors clustered by country."
  ),
  rows = c("FE: cntry" = "Country fixed effects"),
  vcov = ~cntry
)
trust_table
```

<div id="tbl-models">

<table class="regression" data-quarto-disable-processing="true" data-quarto-disable-processing='true'>
<thead>
<tr>
<td></td>
<th align="center">(1)</th>
<th align="center">(2)</th>
<th align="center">(3)</th>
</tr>
</thead>
<tfoot><tr><td colspan='4'><em>Source:</em> European Social Survey, round 11.</td></tr>
<tr><td colspan='4'><em>Note:</em> OLS. Standard errors clustered by country.</td></tr>
<tr><td colspan='4'>* <em>p</em> &lt; .05; ** <em>p</em> &lt; .01; *** <em>p</em> &lt; .001 (two-tailed)</td></tr></tfoot>
<tbody>
<tr><td>Education (years)</td><td align="center">0.066***</td><td align="center">0.038***</td><td align="center">0.040***</td></tr>
<tr><td></td><td align="center">(0.016)</td><td align="center">(0.009)</td><td align="center">(0.008)</td></tr>
<tr><td>Age (decades)</td><td align="center"></td><td align="center"></td><td align="center">0.025</td></tr>
<tr><td></td><td align="center"></td><td align="center"></td><td align="center">(0.017)</td></tr>
<tr><td>Woman</td><td align="center"></td><td align="center"></td><td align="center">0.040</td></tr>
<tr class="rule"><td></td><td align="center"></td><td align="center"></td><td align="center">(0.033)</td></tr>
<tr><td>Country fixed effects</td><td align="center"></td><td align="center">Yes</td><td align="center">Yes</td></tr>
<tr><td><em>N</em></td><td align="center">48,147</td><td align="center">48,147</td><td align="center">48,147</td></tr>
<tr class="rule"><td>R²</td><td align="center">0.01</td><td align="center">0.15</td><td align="center">0.15</td></tr>
</tbody>
</table>

Table 3. Education and Trust in Politicians, Three Models
</div>

People with more education trust politicians more. Each additional year goes with <span class="num">0.066</span> points more trust. Within countries it is <span class="num">0.038</span>, and age and gender hardly change that.

Two habits make this easier to read later:

- **Name each model after what is in it**, starting with `lm_`. The table takes the whole list, a plot takes the one you need.
- **Write out every formula.** [`update()`](https://rdrr.io/r/stats/update.html) saves some typing, but then you have to read three models to understand the last one.

## Into the LaTeX paper

R writes only the table. Caption and label stay in the paper, where you write them:

``` r
dir.create(here::here("tables"), showWarnings = FALSE)

trust_table |>
  # the paper has its own \begin{table}, with the caption
  tinytable::theme_latex(environment_table = FALSE) |>
  tinytable::save_tt(
    here::here("tables/trust-education.tex"),
    overwrite = TRUE
  )
```

<details>
<summary>
The file R writes
</summary>

**tables/trust-education.tex**

``` latex
\begin{talltblr}[         %% tabularray outer open
entry=none,label=none,
note{}={\emph{Source:} European Social Survey, round 11.},
note{{}}={\emph{Note:} OLS. Standard errors clustered by country.},
note{{}{}}={* \emph{p} \textless{} .05; ** \emph{p} \textless{} .01; *** \emph{p} \textless{} .001 (two-tailed)},
]                     %% tabularray outer close
{                     %% tabularray inner open
colspec={Q[]Q[]Q[]Q[]},
hline{2}={1-4}{solid, black, 0.05em},
hline{8}={1-4}{solid, black, 0.05em},
hline{1}={1-4}{solid, black, 0.08em},
hline{11}={1-4}{solid, black, 0.08em},
column{2-4}={}{halign=c},
column{1}={}{halign=l},
}                     %% tabularray inner close
& (1) & (2) & (3) \\
Education (years) & 0.066*** & 0.038*** & 0.040*** \\
& (0.016) & (0.009) & (0.008) \\
Age (decades) &  &  & 0.025 \\
&  &  & (0.017) \\
Woman &  &  & 0.040 \\
&  &  & (0.033) \\
Country fixed effects &  & Yes & Yes \\
\emph{N} & 48,147 & 48,147 & 48,147 \\
R² & 0.01 & 0.15 & 0.15 \\
\end{talltblr}
```

<p class="file-link"><a href="tables/trust-education.tex" download>Download the file</a></p>
</details>

This is the complete preamble. Compile it with [LuaLaTeX](https://www.luatex.org),[^5] which the LaTeX Project [recommends for new documents](https://latex3.github.io/tagging-project/documentation/usage-instructions). The older [pdfLaTeX](https://ctan.org/pkg/pdftex) stops at the minus sign of negative numbers.

**main.tex**

``` latex
\documentclass{article}

\usepackage{tabularray}
\UseTblrLibrary{siunitx}
% title: bold number, on the left
\usepackage[labelfont=bf,labelsep=period,
  singlelinecheck=off,position=top]{caption}
```

And this is the results section, in its own file. `main.tex` loads it with `\input{sections/03-results}`:

**sections/03-results.tex**

``` latex
\section{Results}

People with more education trust politicians more
(table~\ref{tab:trust-education}, model 1).

\begin{table}
  \caption{Education and Trust in Politicians}
  \label{tab:trust-education}
  \input{tables/trust-education}
\end{table}
```

What comes out, compiled from exactly these files:

<figure class="paper">
<a href="paper.pdf"><img src="paper.png" width="1625" height="1190" alt="A page of a paper: table 1 with three models, its notes below, and the sentence that refers to it"></a>
<figcaption>Compiled with LuaLaTeX, nothing edited by hand. <a href="paper.pdf">Open the PDF</a></figcaption>
</figure>

From now on, a new table only means running R and compiling again. `main.tex` and the text stay as they are.

[`\ref`](https://latexref.xyz/_005cref.html) prints the number of the table, so it stays right when tables move. For that, the label has to come after the caption. The `~` keeps "table" and its number on the same line.

Use one name everywhere: `trust-education` is the file and `tab:trust-education` the label. The outcome comes first, then the main variable.[^6]

A `%` in a note, as in "95% CI", would break the document. [`format_tt()`](https://vincentarelbundock.github.io/tinytable/man/format_tt.html) takes care of that.

### If you write in {Overleaf}

{Overleaf} doesn't run your R scripts, so `tables/` has to get there. Uploading the folder by hand works, but you will forget it at some point. It is safer to keep the whole paper in one folder on your computer and sync it, with [Git, GitHub, or Dropbox](https://docs.overleaf.com/getting-started/free-and-premium-plans/premium-features). All three need a paid plan, which many universities have. GitHub syncs [only when you click](https://docs.overleaf.com/integrations-and-add-ons/git-integration-and-github-synchronization/github), Dropbox by itself.

New projects still use pdfLaTeX, so [change the compiler](https://docs.overleaf.com/getting-started/recompiling-your-project/selecting-a-tex-live-version-and-latex-compiler) to LuaLaTeX in the settings.

If an old project doesn't compile, look at its [TeX Live version](https://docs.overleaf.com/troubleshooting-and-support/tex-live). New projects get the latest one, but old projects keep theirs until you change it in the settings.

## On a website

In a {Quarto} file, you don't need a saved file or a preamble. Print the table in a chunk, and it works for {HTML} and {PDF}:

```` markdown
```{r}
#| label: tbl-trust-education
#| tbl-cap: "Education and Trust in Politicians"
trust_table
```

As @tbl-trust-education shows, …
````

The label has to start with `tbl-`. Then `@tbl-trust-education` becomes a numbered link. For the APSA style of title and link, add this to the [YAML header](https://quarto.org/docs/get-started/hello/rstudio.html#yaml-header) once:

``` yaml
tbl-cap-location: top
crossref:
  title-delim: "."
  tbl-prefix: table
```

## Run it all again

New data, a new control, or a coauthor's laptop: it is always the same two lines, and then you compile the paper.

``` r
source(here::here("R/01-import.R"))
source(here::here("R/02-tables.R"))
```

Make sure to rerun in a clean, fresh R session.

## The same as a package

<!-- lint-ignore function-link -->

`regression_table()` is short, so that you can read it and change it. {papertable} does the same and much more. Its [`reg_table()`](https://kleinlennart.github.io/papertable/reference/reg_table.html) takes the same arguments:

``` r
# install.packages("pak")
pak::pak("kleinlennart/papertable")
library(papertable)

trust_table <- reg_table(
  models = models,
  labels = labels,
  note = c(
    ess_source,
    "*Note:* OLS. Standard errors clustered by country."
  ),
  rows = c("FE: cntry" = "Country fixed effects"),
  vcov = ~cntry
)
save_tex(
  trust_table,
  here::here("tables/trust-education.tex")
)
```

It also points out what could confuse your readers. If you fit the three models to `ess` instead of `model_dat`, it says:

``` text
! The models don't use the same observations: 48,462 in
  "(1)" and "(2)"; 48,147 in "(3)". [different-samples]
ℹ Values are missing in: `age` (315).
```

It names misspelled labels, too. For categorical variables, it adds the reference category, and [`desc_table()`](https://kleinlennart.github.io/papertable/reference/desc_table.html) describes the sample with the same [`labels`](#labels). The file from [`save_tex()`](https://kleinlennart.github.io/papertable/reference/save_tex.html) also compiles with pdfLaTeX.

[^1]: The models here are unweighted to keep the code short. For a real analysis, the ESS [asks you to use weights](https://www.europeansocialsurvey.org/methodology/ess-methodology/data-processing-and-archiving/weighting): keep `anweight` in the data and add `weights = anweight` to [`lm()`](https://rdrr.io/r/stats/lm.html). It matters: the coefficient in this first model drops from <span class="num">0.066</span> to <span class="num">0.040</span>.

[^2]: Showing every control is common, but their coefficients are easy to misread. They are not effects in the same sense as your main variable. Epidemiologists call this the [Table 2 fallacy](https://pmc.ncbi.nlm.nih.gov/articles/PMC3626058/).

[^3]: `"HC2"` is robust to unequal variance, and a formula such as `~cntry` clusters. Both need {sandwich} installed. The [help page](https://modelsummary.com/man/modelsummary.html) lists all options.

[^4]: Always choose the standard errors yourself with `vcov`. With fixed effects, [`feols()`](https://lrberge.github.io/fixest/reference/feols.html) used to cluster them by default. [Since version 0.13](https://lrberge.github.io/fixest/news/index.html), it doesn't.

[^5]: LuaLaTeX and pdfLaTeX are two programs that turn the same `.tex` files into a PDF. An editor for LaTeX has a setting for which one it uses.

[^6]: `tab:` is the [usual prefix](https://latexref.xyz/_005clabel.html) for tables in LaTeX. {Quarto} needs `tbl-` instead, in lowercase and without underscores.
