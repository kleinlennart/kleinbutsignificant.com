---
title: A Political Scientist's Guide to Getting Data into R
date: '2026-12-28'
description: Best practices for importing social science data
tags:
  - R
  - tidyverse
  - packages
  - data
  - surveys
  - political science
  - guide
showToc: true
numberSections: true
shareImage: ./share.png
---


## What goes with what

| File | Where you meet it | Read it with |
|:-----------------------|:-----------------------|:-----------------------|
| `.csv`, `.tsv` | almost everywhere | {readr}: [`read_csv()`](https://readr.tidyverse.org/reference/read_delim.html), [`read_tsv()`](https://readr.tidyverse.org/reference/read_delim.html) |
| `.xlsx`, `.xls` | ministries, statistics offices, coauthors | {readxl}: [`read_excel()`](https://readxl.tidyverse.org/reference/read_excel.html) |
| `.sav`, `.por` | SPSS: ESS, ANES, Eurobarometer | {haven}: [`read_sav()`](https://haven.tidyverse.org/reference/read_spss.html), [`read_por()`](https://haven.tidyverse.org/reference/read_spss.html) |
| `.dta` | Stata: the same surveys, V-Dem, Chapel Hill | {haven}: [`read_dta()`](https://haven.tidyverse.org/reference/read_dta.html) |
| `.sas7bdat` | SAS: rare, sometimes GSS or CSES | {haven}: [`read_sas()`](https://haven.tidyverse.org/reference/read_sas.html) |
| `.rds` | your own files, replication packages | {readr}: [`read_rds()`](https://readr.tidyverse.org/reference/read_rds.html), base R: [`readRDS()`](https://rdrr.io/r/base/readRDS.html) |
| `.rdata` | replication packages | base R: [`load()`](https://rdrr.io/r/base/load.html) |
| Google Sheets | data coded by hand, in a team | {googlesheets4}: [`read_sheet()`](https://googlesheets4.tidyverse.org/reference/range_read.html) |
| `.parquet` | large files | {nanoparquet}: [`read_parquet()`](https://nanoparquet.r-lib.org/reference/read_parquet.html) |

{readxl}, {haven}, and {googlesheets4} are installed with {tidyverse},[^1] but not loaded with it.

You often don't need [`library(haven)`](https://rdrr.io/r/base/library.html) at all. [`haven::read_sav()`](https://haven.tidyverse.org/reference/read_spss.html) works without it and is more explicit: everyone can see which package the function comes from. The same goes for [`readr::read_csv()`](https://readr.tidyverse.org/reference/read_delim.html).

## Which file to download

Many datasets come in several formats, choose wisely!

### Surveys

| Pick    | Format | Why                                                 |
|:--------|:-------|:----------------------------------------------------|
| **1st** | `.sav` | keeps question text, labels, and missing codes      |
| **2nd** | `.dta` | keeps text and labels, missing codes only sometimes |
| **3rd** | `.csv` | bare numbers, you need the codebook                 |

### Country data

| Pick    | Format     | Why                                             |
|:--------|:-----------|:------------------------------------------------|
| **1st** | `.parquet` | small and fast, but few providers offer it      |
| **2nd** | `.csv`     | opens everywhere, usually all you need          |
| **3rd** | `.xlsx`    | title rows, notes, and merged cells to clean up |

## Where to put it

``` text
my-paper/
├── my-paper.Rproj
├── data/
│   ├── raw/              # never edit
│   │   ├── ess/
│   │   │   ├── ESS11.sav
│   │   │   └── codebook.html
│   │   └── vdem/
│   └── processed/        # made by scripts
│       └── ess.rds
├── R/
│   ├── 01-import.R
│   └── 02-model.R
└── output/               # figures, tables
```

The one rule that matters: **never change a file in `data/raw/`**. Everything in `data/processed/` comes out of a script, so you can delete it and make it again. Keep the codebook next to the data it describes.[^2]

### Find files with {here}

[`here::here()`](https://here.r-lib.org/reference/here.html) builds paths from the project folder. The same line works in a script, in a Quarto file in a subfolder, and on your coauthor's laptop. No [`setwd()`](https://rdrr.io/r/base/getwd.html).

<figure>
<img src="here.webp" width="400" height="344" loading="lazy" alt="Cartoon of two paths. On the left, a scared fuzzy monster runs out of a spooky forest, where setwd() calls and broken file paths are written on the branches. On the right, a sunny path with flowers and a rainbow, with signs saying “here!” and “it’s all right here!”. A monster with a backpack looks towards the sunny path. Title: “here: find your path!”">
<figcaption>
Artwork by <a href="https://github.com/allisonhorst/stats-illustrations">Allison Horst</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
</figcaption>
</figure>

``` r
here::here("data/raw/ess/ESS11.sav")
```

    [1] "/Users/kleinlennart/my-paper/data/raw/ess/ESS11.sav"

Then load the file:[^3]

``` r
library(tidyverse)

ess <- haven::read_sav(
  here::here("data/raw/ess/ESS11.sav")
)
ess
```

    # A tibble: 6 × 4
      cntry  agea gndr       trstplt  
      <chr> <dbl> <dbl+lbl>  <dbl+lbl>
    1 DE       34 1 [Male]    4       
    2 DE       77 2 [Female] NA       
    3 FR       51 2 [Female]  6       
    4 FR       29 1 [Male]    2       
    5 PL       45 2 [Female] NA       
    6 PL       62 1 [Male]    5       

The labels are still there, and the two people who gave no answer are `NA`.

### Start with a blank slate

By default, RStudio offers to save everything in your workspace to a hidden `.RData` file and loads it again next time. Old objects then stay around, and your script works only because of something you ran last week. Turn it off once, for all projects:

``` r
usethis::use_blank_slate()
```

[`use_blank_slate()`](https://usethis.r-lib.org/reference/use_blank_slate.html) changes the RStudio setting. After that, restart R often and run your script from the top. If it breaks, you want to know now.

## Surveys: labels and missing codes

### Look before you load

Big surveys have hundreds of variables. With `n_max = 0`, {haven} reads only the names and labels, which takes no time even for a huge file:

``` r
haven::read_sav(
  here::here("data/raw/ess/ESS11.sav"),
  n_max = 0
) |>
  map_chr(\(x) attr(x, "label")) |>
  enframe("variable", "label")
```

    # A tibble: 4 × 2
      variable label               
      <chr>    <chr>               
    1 cntry    Country             
    2 agea     Age of respondent   
    3 gndr     Gender              
    4 trstplt  Trust in politicians

Then load only what you need:

``` r
haven::read_sav(
  here::here("data/raw/ess/ESS11.sav"),
  col_select = c(cntry, starts_with("trst"))
) |>
  names()
```

    [1] "cntry"   "trstplt"

Always keep the ID, weight, stratum, and cluster columns too, even if you don't need them yet. In the European Social Survey (ESS), these are `idno`, `anweight`, `stratum`, and `psu`. Without them, your estimates can be wrong later.

### Turn labels into factors

{haven} keeps the numbers and attaches the labels. That is good for checking, but models and plots want one or the other. Use [`as_factor()`](https://forcats.tidyverse.org/reference/as_factor.html) for categories and [`zap_labels()`](https://haven.tidyverse.org/reference/zap_labels.html) for scales.

Don't overwrite the originals. Give the results a new name, so you can still check them against the codes. The [convention](https://style.tidyverse.org/syntax.html#sec-objectnames) is `snake_case`, with a name that says what is inside:

``` r
ess_clean <- ess |>
  mutate(
    gender = as_factor(gndr),
    trust_politicians = haven::zap_labels(trstplt)
  )
ess_clean
```

    # A tibble: 6 × 6
      cntry  agea gndr       trstplt   gender trust_politicians
      <chr> <dbl> <dbl+lbl>  <dbl+lbl> <fct>              <dbl>
    1 DE       34 1 [Male]    4        Male                   4
    2 DE       77 2 [Female] NA        Female                NA
    3 FR       51 2 [Female]  6        Female                 6
    4 FR       29 1 [Male]    2        Male                   2
    5 PL       45 2 [Female] NA        Female                NA
    6 PL       62 1 [Male]    5        Male                   5

In real surveys, [`as_factor()`](https://forcats.tidyverse.org/reference/as_factor.html) also keeps levels that nobody has, such as "No answer". They show up in tables and plots until you remove them with [`fct_drop()`](https://forcats.tidyverse.org/reference/fct_drop.html).

### Keep "refused" apart from "don't know"

[`read_sav()`](https://haven.tidyverse.org/reference/read_spss.html) turns both into `NA`. If the difference matters, ask for the original codes with `user_na = TRUE`:

``` r
ess_na <- haven::read_sav(
  here::here("data/raw/ess/ESS11.sav"),
  user_na = TRUE
)
count(ess_na, as_factor(trstplt))
```

    # A tibble: 6 × 2
      `as_factor(trstplt)`     n
      <fct>                <int>
    1 2                        1
    2 4                        1
    3 5                        1
    4 6                        1
    5 Refusal                  1
    6 Don't know               1

Be careful with this one. [`is.na()`](https://rdrr.io/r/base/NA.html) still says the codes are missing, but [`mean()`](https://rdrr.io/r/base/mean.html) counts them, even with `na.rm = TRUE`:

``` r
# wrong: includes 77 and 88
mean(ess_na$trstplt, na.rm = TRUE)
```

    [1] 30.33333

``` r
# right
mean(ess$trstplt, na.rm = TRUE)
```

    [1] 4.25

An average of 30 on a scale from 0 to 10 is easy to spot. In the real ESS, the mistake looks plausible: average trust is 4.8 instead of 3.5, and Serbia jumps from 21st to 2nd of 30 countries.[^4] Look at the reasons first, then go back to the version with `NA`.

## Messy CSV files

**Missing codes.** A CSV can't say that 77 means "refused". Setting `na` for the whole file looks like the obvious fix, but it also removes everyone who is 77 years old:

``` r
readr::read_csv(
  here::here("data/raw/ess/ESS11.csv"),
  na = c("", "77", "88"),
  show_col_types = FALSE
)
```

    # A tibble: 6 × 4
      cntry  agea  gndr trstplt
      <chr> <dbl> <dbl>   <dbl>
    1 DE       34     1       4
    2 DE       NA     2      NA
    3 FR       51     2       6
    4 FR       29     1       2
    5 PL       45     2      NA
    6 PL       62     1       5

So do it per variable:

``` r
readr::read_csv(
  here::here("data/raw/ess/ESS11.csv"),
  show_col_types = FALSE
) |>
  mutate(
    trust_politicians = if_else(trstplt > 10, NA, trstplt)
  )
```

    # A tibble: 6 × 5
      cntry  agea  gndr trstplt trust_politicians
      <chr> <dbl> <dbl>   <dbl>             <dbl>
    1 DE       34     1       4                 4
    2 DE       77     2      77                NA
    3 FR       51     2       6                 6
    4 FR       29     1       2                 2
    5 PL       45     2      88                NA
    6 PL       62     1       5                 5

**Semicolons and decimal commas.** Excel in Germany or France saves CSV files this way. Use [`read_csv2()`](https://readr.tidyverse.org/reference/read_delim.html):

``` r
readr::read_csv2(
  I("state;share\nBavaria;12,5\nHesse;9,1"),
  show_col_types = FALSE
)
```

    # A tibble: 2 × 2
      state   share
      <chr>   <dbl>
    1 Bavaria  12.5
    2 Hesse     9.1

**Broken umlauts and accents.** If Thüringen arrives as `Th\xfcringen`, the file isn't in UTF-8, which {readr} expects. Name the right encoding in [`locale()`](https://readr.tidyverse.org/reference/locale.html). For older files from Western Europe, try `latin1` first:

``` r
readr::read_csv2(
  here::here("data/raw/states.csv"),
  locale = readr::locale(encoding = "latin1"),
  show_col_types = FALSE
)
```

    # A tibble: 2 × 2
      state     share
      <chr>     <dbl>
    1 Thüringen  12.5
    2 Hessen      9.1

Not sure? [`guess_encoding()`](https://readr.tidyverse.org/reference/encoding.html) looks at the file and suggests one. [`locale()`](https://readr.tidyverse.org/reference/locale.html) can also set the decimal mark, and [`locale("de", date_format = "%d. %B %Y")`](https://readr.tidyverse.org/reference/locale.html) reads dates such as "3. März 2024".

**Column types.** {readr} guesses them, and usually well. In a script you run again later, write them down with [`cols()`](https://readr.tidyverse.org/reference/cols.html), so you get a warning when the file has changed. Region codes such as `01001` should stay text, or they lose the zero:

``` r
readr::read_csv(
  path,
  col_types = cols(
    region = "c",
    year = "i",
    turnout = "d"
  )
)
```

By default, {readr} guesses from the first 1,000 rows. In the ESS, one column has a single answer, in row 27,739: {readr} takes the column for `TRUE`/`FALSE` and turns that answer into `NA`. With `guess_max = Inf`, it looks at every row first.

## Messy Excel files

First see which sheets there are, with [`excel_sheets()`](https://readxl.tidyverse.org/reference/excel_sheets.html). Then name the cells you want, which skips title rows above the table and notes below it. The example file ships with {readxl}:

``` r
path <- readxl::readxl_example("deaths.xlsx")

readxl::excel_sheets(path)
```

    [1] "arts"  "other"

``` r
readxl::read_excel(path, range = "arts!A5:C15") |>
  head(3)
```

    # A tibble: 3 × 3
      Name          Profession   Age
      <chr>         <chr>      <dbl>
    1 David Bowie   musician      69
    2 Carrie Fisher actor         60
    3 Chuck Berry   musician      90

Never fix the file by hand in Excel. The next download will have the same problem, and nobody can see what you changed.

## Load, clean, save

Do the import once, in its own script: load the raw file, clean it, look at the result, and save it.

``` r
# R/01-import.R
library(tidyverse)

ess <- haven::read_sav(
  here::here("data/raw/ess/ESS11.sav")
)

ess_clean <- ess |>
  mutate(
    gender = as_factor(gndr),
    trust_politicians = haven::zap_labels(trstplt)
  )

ess_clean |>
  readr::write_rds(
    here::here("data/processed/ess.rds"),
    compress = "gz"
  )
```

Every analysis starts from the clean copy:

``` r
# R/02-model.R
library(tidyverse)

ess <- readr::read_rds(here::here("data/processed/ess.rds"))
glimpse(ess)
```

    Rows: 6
    Columns: 6
    $ cntry             <chr> "DE", "DE", "FR", "FR", "PL", "P…
    $ agea              <dbl> 34, 77, 51, 29, 45, 62
    $ gndr              <dbl+lbl> 1, 2, 2, 1, 2, 1
    $ trstplt           <dbl+lbl>  4, NA,  6,  2, NA,  5
    $ gender            <fct> Male, Female, Female, Male, Fema…
    $ trust_politicians <dbl> 4, NA, 6, 2, NA, 5

An `.rds` file brings back exactly what you saved, including factors and labels. A CSV would lose both. [`write_rds()`](https://readr.tidyverse.org/reference/read_rds.html) compresses only if you ask for it. With `compress = "gz"`, the full ESS file takes 13 MB instead of 280, and reads about as fast.

## When reading is slow

I timed the full ESS file, with 50,116 people and 691 variables:

| What | Seconds |
|:-----------------------------------|-----------------------------------:|
| [`read_sav()`](https://haven.tidyverse.org/reference/read_spss.html), everything | 2.10 |
| [`read_sav()`](https://haven.tidyverse.org/reference/read_spss.html), five variables | 0.21 |
| [`read_csv()`](https://readr.tidyverse.org/reference/read_delim.html), everything | 0.80 |
| [`read_parquet()`](https://nanoparquet.r-lib.org/reference/read_parquet.html), everything | 0.09 |
| [`read_parquet()`](https://nanoparquet.r-lib.org/reference/read_parquet.html), five variables | 0.003 |

So, in this order:

1.  **Load fewer columns** with `col_select`. This is often enough.
2.  **Read the slow file once** and work with the clean copy, as above.
3.  **CSV or Parquet file too big for memory?** {duckplyr} runs {dplyr} code on it without loading it completely.

For a large clean copy, or one you also open in Python, use {nanoparquet} instead of `.rds`:

``` r
path <- here::here("data/processed/ess.parquet")

ess_clean |>
  nanoparquet::write_parquet(path)

nanoparquet::read_parquet(path)
```

    # A data frame: 6 × 6
      cntry  agea  gndr trstplt gender trust_politicians
      <chr> <dbl> <dbl>   <dbl> <fct>              <dbl>
    1 DE       34     1       4 Male                   4
    2 DE       77     2      NA Female                NA
    3 FR       51     2       6 Female                 6
    4 FR       29     1       2 Male                   2
    5 PL       45     2      NA Female                NA
    6 PL       62     1       5 Male                   5

Parquet files keep factors but lose {haven}'s labels, so use [`as_factor()`](https://forcats.tidyverse.org/reference/as_factor.html) first.

## Other files

**`.rdata` files.** [`load()`](https://rdrr.io/r/base/load.html) brings objects back under their old names and overwrites yours without asking. Load the file into its own environment, see what is in it, and save what you need as `.rds`:

``` r
old <- new.env()
load(here::here("data/raw/replication.rdata"), envir = old)
ls(old)
```

    [1] "survey"

``` r
old$survey |>
  readr::write_rds(
    here::here("data/processed/replication.rds")
  )
```

**Zip files.** Surveys often come zipped. Since version 2.6, {haven} no longer reads zipped files, so unpack them first with [`unzip()`](https://rdrr.io/r/utils/unzip.html):

``` r
unzip(
  here::here("data/raw/cses/cses_imd_spss.zip"),
  exdir = here::here("data/raw/cses")
)
```

**Google Sheets.** For a public sheet, [`gs4_deauth()`](https://googlesheets4.tidyverse.org/reference/gs4_deauth.html) skips the login. A sheet can change at any time, so save a copy in `data/raw/`:

``` r
googlesheets4::gs4_deauth()

coding <- googlesheets4::read_sheet(
  "https://docs.google.com/..."
)

coding |>
  readr::write_csv(here::here("data/raw/coding.csv"))
```

## The short version

- Download `.sav` for surveys, and `.parquet` or `.csv` for country data.
- Put it in `data/raw/` and never touch it again.
- Find it with [`here::here()`](https://here.r-lib.org/reference/here.html) and start with a blank slate.
- Look at the labels first, then load only the columns you need, plus ID and weights.
- Check the missing codes before you calculate anything.
- Save a clean copy in `data/processed/` and start every analysis from there.

## Further reading

- [Data import](https://r4ds.hadley.nz/data-import.html) in *R for Data Science*, for more on {readr}.
- [Workflow: scripts and projects](https://r4ds.hadley.nz/workflow-scripts.html) in the same book, on project folders and the blank slate.
- [Conversion semantics](https://haven.tidyverse.org/articles/semantics.html), on how {haven} translates labels and missing codes from SPSS, Stata, and SAS.
- [My test script](https://github.com/kleinlennart/kleinbutsignificant.com/blob/master/scripts/test-import-ess.R), which runs these steps on the real ESS file.

[^1]: Use {pak}: run [`install.packages("pak")`](https://rdrr.io/r/utils/install.packages.html) once, then [`pak::pak("tidyverse")`](https://pak.r-lib.org/reference/pak.html). It is faster and has clearer errors than [`install.packages("tidyverse")`](https://rdrr.io/r/utils/install.packages.html). {here}, {usethis}, and {nanoparquet} install the same way.

[^2]: The names vary, the idea doesn't. [Cookiecutter Data Science](https://cookiecutter-data-science.drivendata.org/) uses `raw` and `processed`, the [Social Science Data Editors](https://github.com/social-science-data-editors/template_README) use `raw` and `derived`, and the [TIER Protocol](https://www.projecttier.org/tier-protocol/protocol-4-0/root/), made for teaching, uses `InputData` and `AnalysisData`.

[^3]: This is a made-up survey of six people, in the style of the European Social Survey.

[^4]: Unweighted. Data: European Social Survey European Research Infrastructure (ESS ERIC) (2026) ESS11 - integrated file, edition 4.3 \[Data set\]. Sikt - Norwegian Agency for Shared Services in Education and Research. <https://doi.org/10.21338/ess11e04_3>. Free to download from the [ESS Data Portal](https://ess.sikt.no/en/study/412db4fe-c77a-4e98-8ea4-6c19007f551b/).
