---
title: Do Social Scientists Need DuckDB?
date: 2026-12-28T18:09Z
description: >-
  When DuckDB pays off for survey and country data in R, and when a Parquet file
  with dplyr is enough
shareImage: ./share.png
tags:
  - R
  - tidyverse
  - packages
  - data
  - DuckDB
showToc: true
---


## The short answer

Probably not yet. [DuckDB](https://duckdb.org/) is a very fast database that runs inside R, with no server to set up. But most survey and country datasets are too small for you to notice. **Save your data as [Parquet](https://parquet.apache.org/) first. Add DuckDB when you have millions of rows.**

| Pros | Cons |
|:-----------------------------------|:-----------------------------------|
| very fast with millions of rows | no gain for a normal survey |
| reads files without loading them into R | can't open `.sav` or `.dta` itself[^1] |
| you keep writing {dplyr} code | value labels get lost |
| short checks for whole files | models still run in R |
| the same files work in {Python} too | rows come back in no fixed order |

## Save a Parquet copy first

Parquet files store each variable separately, so R reads only the ones you ask for. Read the original once with {haven}, then save a copy:

``` r
survey <- haven::read_sav(
  here::here("data/raw/survey.sav")
)

survey_clean <- survey |>
  mutate(gender = haven::as_factor(gndr))

survey_clean |>
  nanoparquet::write_parquet(
    here::here("data/processed/survey.parquet")
  )
```

Turn labels into factors before you save, because Parquet keeps only the numbers:

``` r
nanoparquet::read_parquet(
  here::here("data/processed/survey.parquet")
)
```

    # A data frame: 6 × 4
      cntry  gndr trstplt gender
      <chr> <dbl>   <dbl> <fct> 
    1 DE        1       4 Male  
    2 DE        2      NA Female
    3 FR        2       6 Female
    4 FR        1       2 Male  
    5 PL        2      NA Female
    6 PL        1       5 Male  

This one step brings most of the speed, for example when averaging trust in politicians by country in the European Social Survey \[-@ess2026\], with <span class="num">50,116</span> people:[^2]

| File    | Read with     |                        Seconds |
|:--------|:--------------|-------------------------------:|
| `.sav`  | {haven}       |  <span class="num">0.20</span> |
| `.csv`  | {readr}       |  <span class="num">0.14</span> |
| Parquet | {nanoparquet} | <span class="num">0.006</span> |
| Parquet | DuckDB        | <span class="num">0.006</span> |

DuckDB adds nothing here.

## When DuckDB starts to pay off

When running the same task on larger and larger made-up surveys, {dplyr} is faster at first:[^3]

<img src="duckdb-for-social-science.markdown_strict_files/figure-markdown_strict/timings-1.svg" data-fig-alt="Line chart of seconds by number of rows, from 10 thousand to 10 million. dplyr starts lower, passes DuckDB at about 400,000 rows, and reaches 0.62 seconds. DuckDB stays almost flat and ends at 0.05 seconds." />

At 10 million rows, DuckDB needs <span class="num">0.05</span> seconds and {dplyr} <span class="num">0.62</span>. That is <span class="num">12</span> times faster, but you only feel it if you run it again and again.

The better reason is memory. {dplyr} has to load the variables into R first, while DuckDB works on the file and can handle [data larger than your memory](https://duckdb.org/docs/lts/guides/performance/how_to_tune_workloads). Think of register data, web tracking, or millions of social media posts.

## Use it from R

You don't have to learn SQL. {dbplyr} translates your {dplyr} code:

``` r
con <- DBI::dbConnect(duckdb::duckdb())

survey_db <- duckdb::tbl_file(
  con,
  here::here("data/processed/survey.parquet")
)

survey_db |>
  summarise(
    .by = cntry,
    trust = mean(trstplt, na.rm = TRUE)
  ) |>
  arrange(cntry) |>
  collect()
```

    # A tibble: 3 × 2
      cntry trust
      <chr> <dbl>
    1 DE        4
    2 FR        4
    3 PL        5

Nothing runs until [`collect()`](https://dplyr.tidyverse.org/reference/compute.html). Before that, you only build a query, and [`show_query()`](https://dplyr.tidyverse.org/reference/explain.html) shows the SQL. Four things are different from {dplyr}:

- **Order:** without [`arrange()`](https://dplyr.tidyverse.org/reference/arrange.html), rows come back in any order.
- **Missing values:** [`mean()`](https://rdrr.io/r/base/mean.html) always ignores them, even without `na.rm = TRUE`. {dbplyr} warns you once.
- **Factors** arrive as text. Set the order of the levels after [`collect()`](https://dplyr.tidyverse.org/reference/compute.html).
- **Some functions don't exist in SQL**, such as [`weighted.mean()`](https://rdrr.io/r/stats/weighted.mean.html). You get an error, so divide [`sum(x * w)`](https://rdrr.io/r/base/sum.html) by [`sum(w)`](https://rdrr.io/r/base/sum.html), and drop the missing values first.

{duckplyr} promises the same without any changes to your code. But it can't translate [`case_when()`](https://dplyr.tidyverse.org/reference/case-and-replace-when.html), [`str_detect()`](https://stringr.tidyverse.org/reference/str_detect.html), or [`pivot_longer()`](https://tidyr.tidyverse.org/reference/pivot_longer.html) yet. It then goes back to {dplyr} without telling you, and the speed is gone.[^4]

## Relational data

Some data come as several tables that belong together. [ParlGov](https://www.parlgov.org/data-info/) has one for parties, one for elections, and one for governments, linked by IDs \[@doring2024ParlGov\]. This is what databases are made for:

``` r
parlgov_file <- \(name) {
  duckdb::tbl_file(
    con,
    here::here("data/raw/parlgov", name)
  )
}
party <- parlgov_file("view_party.csv")
election <- parlgov_file("view_election.csv")
cabinet <- parlgov_file("view_cabinet.csv")
```

Which party families have led governments since 1990? The governments are in one table, the families in another:

``` r
cabinet |>
  filter(
    prime_minister == 1,
    start_date >= "1990-01-01"
  ) |>
  left_join(
    party |> select(party_id, family_name),
    by = "party_id"
  ) |>
  count(family_name) |>
  arrange(desc(n)) |>
  head(5) |>
  collect()
```

    # A tibble: 5 × 2
      family_name             n
      <chr>               <dbl>
    1 Conservative          234
    2 Social democracy      174
    3 Liberal                95
    4 Christian democracy    78
    5 no family              40

These tables are small, so {dplyr} would be just as good. DuckDB is worth it when one of them has millions of rows, such as single speeches in parliament.

Before you trust a join, look for rows without a partner. Does every party in government have an election result?

``` r
cabinet |>
  filter(cabinet_party == 1) |>
  anti_join(
    election,
    by = join_by(election_id, party_id)
  ) |>
  count(country_name, party_name_short) |>
  arrange(desc(n)) |>
  head(3) |>
  collect()
```

    # A tibble: 3 × 3
      country_name party_name_short     n
      <chr>        <chr>            <dbl>
    1 France       PR                  22
    2 Germany      CDU+CSU             20
    3 France       UDSR                12

No. ParlGov counts CDU and CSU as one party in governments, but as two in elections. If you add up the vote shares of Merkel's first government, you get <span class="num">34%</span>, because only the SPD is found. DuckDB doesn't warn you about this, and neither does {dplyr} by default.

## Check your data

A little SQL is worth it here. `SUMMARIZE` describes every variable in a file:

``` r
DBI::dbGetQuery(
  con,
  "SELECT column_name, min, max, null_percentage
   FROM (SUMMARIZE FROM
     'data/raw/parlgov/view_party.csv')
   WHERE column_name IN
     ('left_right', 'eu_anti_pro', 'party_id')"
)
```

      column_name min    max null_percentage
    1  left_right 0.0 9.8246           18.75
    2 eu_anti_pro 0.0   10.0           35.38
    3    party_id   2   2909            0.00

Of the parties, <span class="num">35%</span> have no position on the EU, which is good to know before you use it.

Comparing two files is just as short, and it can bring surprises. The European Social Survey offers the same data for SPSS and for Stata, but five variables differ. In the Stata file, the country of birth is `6666` for <span class="num">45,534</span> people. That is the code for "not applicable", mostly because they were born in the country they live in. In the SPSS file, they are `NA`.

## A workflow that works

1.  Read the original with {haven}, and turn labels into factors.
2.  Save a Parquet copy in `data/processed/`.
3.  Work with {nanoparquet} and {dplyr}.
4.  Too slow, or too big for your memory? Open the same file with DuckDB and keep your {dplyr} code.
5.  [`collect()`](https://dplyr.tidyverse.org/reference/compute.html) only what you need, and run your models in R.

You can start with the first three today, and add DuckDB later without changing your files.

## Further reading

- [A Political Scientist's Guide to Getting Data into R](../import-data-r/), for everything before the Parquet file.
- [Databases](https://r4ds.hadley.nz/databases.html) in *R for Data Science*, on {dbplyr} and a first look at SQL.
- [Introduction to {dbplyr}](https://dbplyr.tidyverse.org/articles/dbplyr.html).
- [DuckDB in R](https://duckdb.org/docs/lts/clients/r), the official guide.

[^1]: The add-on [stats_duck](https://duckdb.org/community_extensions/extensions/stats_duck) can, but the value labels are lost, and {haven} was faster in a test with the European Social Survey.

[^2]: Reading five variables of round 11 and calculating the average.

[^3]: Average trust by country and year, weighted, median of five runs. {dplyr} reads the file with {nanoparquet}, DuckDB runs through {dbplyr}. Measured on a laptop with an Apple M3 Pro.

[^4]: Tested with {duckplyr} 1.2.2. To get an error instead, open the file with `prudence = "stingy"`.
