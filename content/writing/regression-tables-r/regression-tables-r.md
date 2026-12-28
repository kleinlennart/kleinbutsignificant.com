---
title: From Model to Regression Table
date: '2026-12-28'
description: >-
  How to turn lm() models into clean regression tables for a LaTeX paper and a
  website, straight from R and without editing by hand
tags:
  - R
  - LaTeX
  - Quarto
  - packages
  - regression
  - surveys
  - political science
  - guide
draft: true
showToc: true
---


<!--
Claim: the table in the paper comes straight from the model; nobody edits it by hand.
Reader: political scientists and sociologists who fit lm() models and write in LaTeX or Quarto.
Why now: "the simple best practice standard workflow in Dec 2026"; next in the series after import and DuckDB.
Format: Quarto + R guide. "showing clean simple concise DRY code, not a lot of hacking around",
  "comprehensible (and ideally also easy to pick up and learn)". Not about Word.
Settled: APSA/ASA style with an APA switch; ESS trust in politicians; one function, reg_table().
Title: "might need more workshopping later". Also: "Regression Tables You Never Edit by Hand", "From lm() to LaTeX".
Facts and sources: docs/research/regression-tables.md. Test of the LaTeX route: scripts/test-regression-tables.R.
Style: packages as {modelsummary}, functions as `fn()` with a link to the help page, code up to 60 characters.
-->

## The short answer

<figure class="steps" role="img" aria-label="Four steps: data on people, a model with a rising line, a regression table, and the same table in a paper and on a website. The main effect is blue in each step.">
<div class="step"><svg viewBox="19 12 100 100" aria-hidden="true"><g class="ink" transform="translate(28 24)"><circle cx="0" cy="0" r="5.2"/><path d="M-9 17.5a9 9 0 0 1 18 0Z"/></g><g class="ink" transform="translate(60 24)"><circle cx="0" cy="0" r="5.2"/><path d="M-9 17.5a9 9 0 0 1 18 0Z"/></g><g class="gone" transform="translate(92 24)"><circle cx="0" cy="0" r="5.2"/><path d="M-9 17.5a9 9 0 0 1 18 0Z"/></g><g class="ink" transform="translate(28 55)"><circle cx="0" cy="0" r="5.2"/><path d="M-9 17.5a9 9 0 0 1 18 0Z"/></g><g class="ink" transform="translate(60 55)"><circle cx="0" cy="0" r="5.2"/><path d="M-9 17.5a9 9 0 0 1 18 0Z"/></g><g class="ink" transform="translate(92 55)"><circle cx="0" cy="0" r="5.2"/><path d="M-9 17.5a9 9 0 0 1 18 0Z"/></g><g class="gone" transform="translate(28 86)"><circle cx="0" cy="0" r="5.2"/><path d="M-9 17.5a9 9 0 0 1 18 0Z"/></g><g class="ink" transform="translate(60 86)"><circle cx="0" cy="0" r="5.2"/><path d="M-9 17.5a9 9 0 0 1 18 0Z"/></g><g class="ink" transform="translate(92 86)"><circle cx="0" cy="0" r="5.2"/><path d="M-9 17.5a9 9 0 0 1 18 0Z"/></g></svg><p><strong>Data</strong><span>one clean data set for every model</span></p></div>
<div class="step"><svg viewBox="17.3 12 100 100" aria-hidden="true"><path class="axis" d="M18 16V104H108"/><circle class="dot" cx="31" cy="74" r="3"/><circle class="dot" cx="39" cy="96" r="3"/><circle class="dot" cx="47" cy="64" r="3"/><circle class="dot" cx="54" cy="84" r="3"/><circle class="dot" cx="60" cy="45" r="3"/><circle class="dot" cx="69" cy="75" r="3"/><circle class="dot" cx="77" cy="44" r="3"/><circle class="dot" cx="83" cy="66" r="3"/><circle class="dot" cx="92" cy="27" r="3"/><circle class="dot" cx="100" cy="52" r="3"/><path class="hot-line" d="M25 91L104 36"/></svg><p><strong>Model</strong><span>start simple, then add controls</span></p></div>
<div class="step"><svg viewBox="18.3 12 100 100" aria-hidden="true"><g transform="translate(19 18) scale(1)"><path class="rule" d="M0 0H82"/><rect class="line" x="40" y="6" width="12" height="4.4" rx="2.2"/><rect class="line" x="64" y="6" width="12" height="4.4" rx="2.2"/><path class="rule" d="M0 16H82"/><rect class="inkbar" x="0" y="23" width="28" height="4.4" rx="2.2"/><rect class="hot" x="38" y="23" width="14" height="4.4" rx="2.2"/><rect class="hot" x="62" y="23" width="14" height="4.4" rx="2.2"/><text class="star" x="53" y="31">*</text><text class="star" x="77" y="31">*</text><rect class="line" x="0" y="34" width="20" height="4.4" rx="2.2"/><rect class="line" x="64" y="34" width="12" height="4.4" rx="2.2"/><rect class="line" x="0" y="45" width="25" height="4.4" rx="2.2"/><rect class="line" x="64" y="45" width="12" height="4.4" rx="2.2"/><path class="rule" d="M0 56H82"/><rect class="line" x="0" y="63" width="10" height="4.4" rx="2.2"/><rect class="line" x="38" y="63" width="14" height="4.4" rx="2.2"/><rect class="line" x="62" y="63" width="14" height="4.4" rx="2.2"/><path class="rule" d="M0 74H82"/><rect class="faint" x="0" y="80" width="46" height="4.4" rx="2.2"/></g></svg><p><strong>Table</strong><span>one function, one style</span></p></div>
<div class="step"><svg viewBox="11.4 12 100 100" aria-hidden="true"><g><rect class="page" x="42" y="14" width="62" height="58" rx="4"/><path class="rule-thin" d="M42 24H104"/><circle class="mac-red" cx="48" cy="19" r="1.8"/><circle class="mac-yellow" cx="53" cy="19" r="1.8"/><circle class="mac-green" cx="58" cy="19" r="1.8"/><rect class="line" x="79" y="31" width="18" height="3.2" rx="1.6"/><rect class="line" x="79" y="38" width="12" height="3.2" rx="1.6"/><rect class="line" x="79" y="45" width="16" height="3.2" rx="1.6"/></g><g><path class="page" d="M14 28H61L74 41V108a2 2 0 0 1-2 2H14a2 2 0 0 1-2-2V30a2 2 0 0 1 2-2Z"/><path class="fold" d="M61 28V39a2 2 0 0 0 2 2H74Z"/><rect class="inkbar" x="20" y="36" width="34" height="3.2" rx="1.6"/><rect class="line" x="20" y="43" width="46" height="3.2" rx="1.6"/><rect class="line" x="20" y="48.5" width="40" height="3.2" rx="1.6"/><g transform="translate(21.5 57) scale(0.52)"><path class="rule" d="M0 0H82"/><rect class="line" x="40" y="6" width="12" height="4.4" rx="2.2"/><rect class="line" x="64" y="6" width="12" height="4.4" rx="2.2"/><path class="rule" d="M0 16H82"/><rect class="inkbar" x="0" y="23" width="28" height="4.4" rx="2.2"/><rect class="hot" x="38" y="23" width="14" height="4.4" rx="2.2"/><rect class="hot" x="62" y="23" width="14" height="4.4" rx="2.2"/><rect class="line" x="0" y="34" width="20" height="4.4" rx="2.2"/><rect class="line" x="64" y="34" width="12" height="4.4" rx="2.2"/><rect class="line" x="0" y="45" width="25" height="4.4" rx="2.2"/><rect class="line" x="64" y="45" width="12" height="4.4" rx="2.2"/><path class="rule" d="M0 56H82"/><rect class="line" x="0" y="63" width="10" height="4.4" rx="2.2"/><rect class="line" x="38" y="63" width="14" height="4.4" rx="2.2"/><rect class="line" x="62" y="63" width="14" height="4.4" rx="2.2"/><path class="rule" d="M0 74H82"/><rect class="faint" x="0" y="80" width="46" height="4.4" rx="2.2"/></g><rect class="line" x="20" y="103" width="30" height="3.2" rx="1.6"/></g><rect class="html" x="77" y="56" width="34" height="14" rx="3"/><text class="label" x="94.2" y="66.2">HTML</text><rect class="pdf" x="52" y="94" width="29" height="14" rx="3"/><text class="label" x="66.5" y="104.2">PDF</text></svg><p><strong>Paper</strong><span>in LaTeX or online, nothing typed by hand</span></p></div>
</figure>

- fit with [`lm()`](https://rdrr.io/r/stats/lm.html), make the table with {modelsummary}, style and save it with {tinytable}
- one function holds the style; `\input{}` puts the table into the paper, "without any changes needed to the file"
- TODO: a picture of the finished LaTeX table here?

## One simple model

- example: does education go with trust in politicians? \[@ess2026\]
- start with the plain call, before any styling

``` r
model_dat <- ess |>
  select(trust, education, age, woman, interest, cntry) |>
  drop_na()
```

- first the data for all models: complete cases on every variable any model uses. Otherwise [`lm()`](https://rdrr.io/r/stats/lm.html) drops missing values model by model, and the columns describe different people
- 50,116 people in the survey, 48,091 in the models. Report both in the paper

``` r
simple <- lm(trust ~ education, data = model_dat)
simple
```

    Call:
    lm(formula = trust ~ education, data = model_dat)

    Coefficients:
    (Intercept)    education  
        2.65250      0.06602  

- base R prints only the two coefficients. [`summary()`](https://rdrr.io/r/base/summary.html) has the rest:

``` r
summary(simple)
```

    Call:
    lm(formula = trust ~ education, data = model_dat)

    Residuals:
        Min      1Q  Median      3Q     Max 
    -5.9536 -2.1807  0.0271  1.7533  7.3475 

    Coefficients:
                Estimate Std. Error t value Pr(>|t|)    
    (Intercept) 2.652499   0.038997   68.02   <2e-16 ***
    education   0.066022   0.002813   23.47   <2e-16 ***
    ---
    Signif. codes:  
    0 '***' 0.001 '**' 0.01 '*' 0.05 '.' 0.1 ' ' 1

    Residual standard error: 2.473 on 48089 degrees of freedom
    Multiple R-squared:  0.01132,   Adjusted R-squared:  0.0113 
    F-statistic: 550.8 on 1 and 48089 DF,  p-value: < 2.2e-16

- everything is there, but you would have to copy it by hand. {modelsummary} makes a table from the same model:

``` r
modelsummary::modelsummary(simple)
```

<div id="tbl-plain">

<table class="regression" data-quarto-disable-processing="true" data-quarto-disable-processing='true'>
<thead>
<tr>
<th> </th>
<th align="center">(1)</th>
</tr>
</thead>
<tbody>
<tr><td>(Intercept)</td><td align="center">2.652</td></tr>
<tr><td></td><td align="center">(0.039)</td></tr>
<tr><td>education</td><td align="center">0.066</td></tr>
<tr class="rule"><td></td><td align="center">(0.003)</td></tr>
<tr><td>Num.Obs.</td><td align="center">48091</td></tr>
<tr><td>R2</td><td align="center">0.011</td></tr>
<tr><td>R2 Adj.</td><td align="center">0.011</td></tr>
<tr><td>AIC</td><td align="center">223582.6</td></tr>
<tr><td>BIC</td><td align="center">223609.0</td></tr>
<tr><td>Log.Lik.</td><td align="center">-111788.318</td></tr>
<tr class="rule"><td>RMSE</td><td align="center">2.47</td></tr>
</tbody>
</table>

Table 1: The Default Table
</div>

- works, but not ready for a paper: variable names from the data, eight fit statistics, no note

## What journals ask for

- APSA [Style Manual](https://connect.apsanet.org/stylemanual/wp-content/uploads/sites/43/2023/12/Style-Manual-for-Political-Science-December-2023-Revision.pdf), pp. 59--60: readable without the text; stars at .05, .01, and .001 or a column of p-values, "even if standard errors are provided"; order below the table: source, note, significance
- small things in the same manual: headline capitals in the title, sentence case in the rows, "table 1" in lowercase in the text
- TODO: APSA sets *Note:* and *N* in italics; the function does not yet
- American Sociological Review: the same three levels; say if tests are two-tailed
- APA: prefers exact p-values. TODO: check in the manual itself, so far only from secondary guides
- TODO: controls in the table or in the note? The "Table 2 fallacy": their coefficients are easy to misread

## One function for every table

- save it as `R/tables.R`; a change here changes every table in the paper

``` r
library(modelsummary)
library(tinytable)
options(modelsummary_format_numeric_latex = "plain")

# One style for every regression table in the project
reg_table <- function(
  models,
  labels,
  note,
  apa = FALSE,
  ...
) {
  style <- if (apa) {
    list(
      statistic = c("conf.int", "p.value"),
      notes = note
    )
  } else {
    list(
      estimate = "{estimate}{stars}",
      stars = c("*" = .05, "**" = .01, "***" = .001),
      notes = list(
        note,
        "* p < .05; ** p < .01; *** p < .001 (two-tailed)"
      )
    )
  }
  shared <- list(
    models = models,
    coef_map = labels,
    fmt = fmt_decimal(digits = 2, pdigits = 3),
    gof_map = list(
      list(
        raw = "country",
        clean = "Country fixed effects",
        fmt = NULL
      ),
      list(raw = "nobs", clean = "N", fmt = scales::comma),
      list(raw = "r.squared", clean = "R²", fmt = 2)
    ),
    escape = FALSE, # format_tt() does it, for every format
    output = "tinytable"
  )
  do.call(modelsummary, c(shared, style, list(...))) |>
    format_tt(escape = TRUE)
}
```

``` r
labels <- c(
  education = "Education (years)",
  age = "Age (decades)",
  woman = "Woman",
  interest = "Political interest (0-3)"
)

reg_table(
  list("(1)" = simple),
  labels = labels,
  note = "Note: OLS. Robust standard errors (HC2).",
  vcov = "HC2"
)
```

<div id="tbl-simple">

<table class="regression" data-quarto-disable-processing="true" data-quarto-disable-processing='true'>
<thead>
<tr>
<th> </th>
<th align="center">(1)</th>
</tr>
</thead>
<tfoot><tr><td colspan='2'>Note: OLS. Robust standard errors (HC2).</td></tr>
<tr><td colspan='2'>* p &lt; .05; ** p &lt; .01; *** p &lt; .001 (two-tailed)</td></tr></tfoot>
<tbody>
<tr><td>Education (years)</td><td align="center">0.07***</td></tr>
<tr class="rule"><td></td><td align="center">(0.00)</td></tr>
<tr><td>N</td><td align="center">48,091</td></tr>
<tr class="rule"><td>R²</td><td align="center">0.01</td></tr>
</tbody>
</table>

Table 2: Education and Trust in Politicians
</div>

- `labels` does three things: names, order, and which rows appear
- `vcov` changes the standard errors without a new model

How the packages and functions fit together:

<figure class="chain">
<section class="chain-step">

![](../../../src/assets/stack/r.webp)

**base R**  
[`lm()`](https://rdrr.io/r/stats/lm.html)  
fits the model

</section>
<section class="chain-box">

**`reg_table()`** the one function you write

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

## Fixed effects

- 29 country rows nobody reads: leave them out of `labels`, and say so in one row instead
- TODO: decide between [`lm()`](https://rdrr.io/r/stats/lm.html) with a helper (below) and {fixest}, which adds the row by itself: `feols(trust ~ education | cntry)`. Same estimates and standard errors in the test

``` r
country_row <- \(model) {
  terms <- attr(terms(model), "term.labels")
  tibble(country = if_else("cntry" %in% terms, "Yes", "No"))
}
```

## Several models side by side

``` r
country <- lm(trust ~ education + cntry, data = model_dat)
full <- lm(
  trust ~ education + age + woman + interest + cntry,
  data = model_dat
)

models <- list(
  "(1)" = simple,
  "(2)" = country,
  "(3)" = full
)

trust_table <- reg_table(
  models,
  labels = labels,
  note = "Note: OLS. Standard errors clustered by country.",
  vcov = ~cntry,
  gof_function = country_row
)
trust_table
```

<div id="tbl-models">

<table class="regression" data-quarto-disable-processing="true" data-quarto-disable-processing='true'>
<thead>
<tr>
<th> </th>
<th align="center">(1)</th>
<th align="center">(2)</th>
<th align="center">(3)</th>
</tr>
</thead>
<tfoot><tr><td colspan='4'>Note: OLS. Standard errors clustered by country.</td></tr>
<tr><td colspan='4'>* p &lt; .05; ** p &lt; .01; *** p &lt; .001 (two-tailed)</td></tr></tfoot>
<tbody>
<tr><td>Education (years)</td><td align="center">0.07***</td><td align="center">0.04***</td><td align="center">0.01</td></tr>
<tr><td></td><td align="center">(0.02)</td><td align="center">(0.01)</td><td align="center">(0.01)</td></tr>
<tr><td>Age (decades)</td><td align="center"></td><td align="center"></td><td align="center">-0.03</td></tr>
<tr><td></td><td align="center"></td><td align="center"></td><td align="center">(0.02)</td></tr>
<tr><td>Woman</td><td align="center"></td><td align="center"></td><td align="center">0.20***</td></tr>
<tr><td></td><td align="center"></td><td align="center"></td><td align="center">(0.04)</td></tr>
<tr><td>Political interest (0-3)</td><td align="center"></td><td align="center"></td><td align="center">0.56***</td></tr>
<tr class="rule"><td></td><td align="center"></td><td align="center"></td><td align="center">(0.04)</td></tr>
<tr><td>Country fixed effects</td><td align="center">No</td><td align="center">Yes</td><td align="center">Yes</td></tr>
<tr><td>N</td><td align="center">48,091</td><td align="center">48,091</td><td align="center">48,091</td></tr>
<tr class="rule"><td>R²</td><td align="center">0.01</td><td align="center">0.15</td><td align="center">0.19</td></tr>
</tbody>
</table>

Table 3: Education and Trust in Politicians, Three Models
</div>

- one name per model: the table takes the list, a plot takes the one you need, such as `full`
- every formula written out, so each model can be read by itself. [`update()`](https://rdrr.io/r/stats/update.html) saves typing, but does not keep N the same: that is what `model_dat` is for
- all models use `model_dat`, so the columns can be compared
- TODO: one sentence on what the table shows; survey weights in a footnote

Check the model before you report it. {easystats} does that in one line, with a page of plots:

``` r
performance::check_model(full)
```

- {modelsummary} is built on two packages of {easystats}: {parameters} for the coefficients, {performance} for the fit
- TODO: show the plots, or one check as text?

The same models in APA style:

``` r
reg_table(
  models,
  labels = labels,
  note = "Note: OLS. 95% CI in brackets, p in parentheses.",
  apa = TRUE,
  vcov = ~cntry,
  gof_function = country_row
)
```

<div id="tbl-apa">

<table class="regression" data-quarto-disable-processing="true" data-quarto-disable-processing='true'>
<thead>
<tr>
<th> </th>
<th align="center">(1)</th>
<th align="center">(2)</th>
<th align="center">(3)</th>
</tr>
</thead>
<tfoot><tr><td colspan='4'>Note: OLS. 95% CI in brackets, p in parentheses.</td></tr></tfoot>
<tbody>
<tr><td>Education (years)</td><td align="center">0.07</td><td align="center">0.04</td><td align="center">0.01</td></tr>
<tr><td></td><td align="center">[0.03, 0.10]</td><td align="center">[0.02, 0.06]</td><td align="center">[-0.01, 0.02]</td></tr>
<tr><td></td><td align="center">(&lt;0.001)</td><td align="center">(&lt;0.001)</td><td align="center">(0.273)</td></tr>
<tr><td>Age (decades)</td><td align="center"></td><td align="center"></td><td align="center">-0.03</td></tr>
<tr><td></td><td align="center"></td><td align="center"></td><td align="center">[-0.06, 0.00]</td></tr>
<tr><td></td><td align="center"></td><td align="center"></td><td align="center">(0.080)</td></tr>
<tr><td>Woman</td><td align="center"></td><td align="center"></td><td align="center">0.20</td></tr>
<tr><td></td><td align="center"></td><td align="center"></td><td align="center">[0.13, 0.27]</td></tr>
<tr><td></td><td align="center"></td><td align="center"></td><td align="center">(&lt;0.001)</td></tr>
<tr><td>Political interest (0-3)</td><td align="center"></td><td align="center"></td><td align="center">0.56</td></tr>
<tr><td></td><td align="center"></td><td align="center"></td><td align="center">[0.48, 0.65]</td></tr>
<tr class="rule"><td></td><td align="center"></td><td align="center"></td><td align="center">(&lt;0.001)</td></tr>
<tr><td>Country fixed effects</td><td align="center">No</td><td align="center">Yes</td><td align="center">Yes</td></tr>
<tr><td>N</td><td align="center">48,091</td><td align="center">48,091</td><td align="center">48,091</td></tr>
<tr class="rule"><td>R²</td><td align="center">0.01</td><td align="center">0.15</td><td align="center">0.19</td></tr>
</tbody>
</table>

Table 4: The Same Models in APA Style
</div>

## Into the LaTeX paper

- R writes only the table; caption and label stay in the paper

``` r
trust_table |>
  theme_latex(environment_table = FALSE) |>
  save_tt(
    here::here("tables/trust-education.tex"),
    overwrite = TRUE
  )
```

What goes into the preamble, once:

**main.tex**

``` latex
% these two only with pdfLaTeX
\usepackage[T1]{fontenc}
\usepackage{lmodern}

\usepackage{tabularray}
\UseTblrLibrary{siunitx}
```

And where the table goes, in the results section:

**sections/03-results.tex**

``` latex
\section{Results}

People with more education trust politicians more
(table~\ref{tab:trust-education}, model 1).

\begin{table}
  \centering
  \caption{Education and Trust in Politicians}
  \label{tab:trust-education}
  \input{tables/trust-education}
\end{table}
```

- `\ref{tab:trust-education}` prints the number of the table with `\label{tab:trust-education}`, so it stays right when tables move. The label comes after the caption: before it, you get the number of the section
- one name everywhere: `trust-education` is the file, `tab:trust-education` the LaTeX label, `tbl-trust-education` the Quarto label. Outcome first, then the main variable. `tab:` is the [usual prefix](https://latexref.xyz/_005clabel.html) in LaTeX; Quarto needs `tbl-`, lowercase, and no underscores
- `~` keeps "table" and its number on one line; lowercase "table" is APSA style
- one file per section (IMRD): `main.tex` loads them with `\input{sections/03-results}`. The path to the table still starts at `main.tex`, not at the section
- two traps, both found while testing: without `T1`, "p \< .05" prints as "p ¡ .05"; an unescaped `%` in the note breaks the document. So the function leaves all escaping to `format_tt()`, for every format
- `lmodern` belongs to `T1`: without it, TinyTeX puts blurry bitmap fonts into the PDF
- TODO: the note is only as wide as the table, so with one model it wraps a lot
- TODO: Overleaf: does it have a new enough tabularray? How to sync `tables/`
- TODO: a real minus sign and decimal alignment; `align = "d"` fails on the "Yes"/"No" row

## On a website

- the same call works in a Quarto file, for HTML and PDF (tested with both, LuaLaTeX and pdfLaTeX): no saved file and no preamble needed

```` markdown
```{r}
#| label: tbl-trust-education
#| tbl-cap: "Education and Trust in Politicians"
trust_table
```

As @tbl-trust-education shows, …
````

- `label` has to start with `tbl-`; then `@tbl-trust-education` becomes a numbered link
- APSA wants "table 1" in lowercase: `crossref: tbl-prefix: table` in the YAML header

## Make it reproducible

- one script from data to `tables/`, so a new dataset means one run
- journals check: APSR and AJPS both rerun the code before they publish
- TODO: {targets} or just a script? Keep it simple

## Working with an agent

- {modelsummary} and {tinytable} have no `llms.txt`; {btw} lets an agent read the help pages of the version you have installed
- TinyTeX leaves out the LaTeX manuals. TODO: test how to add the one for tabularray
- lines for `CLAUDE.md`:

``` text
- Regression tables come from reg_table() in R/tables.R.
- Never edit files in tables/. Change the code, run it again.
- Read the help page before using a tinytable argument.
- After a change, compile the paper and look at the table.
```
