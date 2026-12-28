# DuckDB for survey data

Could DuckDB replace the tidyverse for loading, wrangling, and checking a survey such as the European Social Survey (ESS)? Tested 2026-12-28 on ESS round 11 (50,116 people, 691 variables) with [test-duckdb-ess.R](../../scripts/test-duckdb-ess.R), and on rounds 9–11 with country and party data with [test-duckdb-joins.R](../../scripts/test-duckdb-joins.R).

**Short answer:** not for one round. It adds a step and saves no time you would notice. Three rounds, joined with V-Dem and PopuList, are still instant in dplyr. It helps with millions of rows, data larger than memory, and checks across files. In joins, the hard part is the keys, not the speed.

## Versions and docs

Latest on 2026-12-28, all on CRAN: duckdb 2.0.1, duckplyr 1.2.2, dbplyr 2.6.1. Tested with these.

- DuckDB: [docs](https://duckdb.org/docs/lts/clients/r), [llms.txt](https://duckdb.org/llms.txt); R package: [llms.txt](https://r.duckdb.org/llms.txt)
- duckplyr: [docs](https://duckplyr.tidyverse.org/), [llms.txt](https://duckplyr.tidyverse.org/llms.txt); add `.md` to an article's address for plain text
- dbplyr: [llms.txt](https://dbplyr.tidyverse.org/llms.txt)

## Loading what the ESS offers

Five variables, averaged by country, seconds (median of 3):

| File | Tidyverse | DuckDB |
| --- | --- | --- |
| `.sav` | 0.21 (haven) | 0.81, with an add-on |
| `.csv` | 0.15 (readr) | 2.53; 0.44 when it guesses types from 1,000 rows |
| Parquet | 0.007 (nanoparquet) | 0.007 (SQL), 0.027 (duckplyr) |
| Parquet, stacked 11 times (551,276 rows) | 0.158 (nanoparquet) | 0.013 (SQL), 0.040 (duckplyr) |

- **CSV:** slow because DuckDB works out the types of all 691 columns first. It got `rshipa15` right, where readr guesses wrong. The codes 77 and 88 count as numbers, as in readr.
- **SPSS and Stata:** DuckDB can't read them itself. Of four community add-ons, only [stats_duck](https://duckdb.org/community_extensions/extensions/stats_duck) 0.9.1 installed on DuckDB 2.0.1; `read_stat`, `prs`, and `dta` did not. It read values and missing codes correctly and gives the question text, but no value labels: labelled variables arrive as plain numbers, from `.sav` and `.dta`.
- **Labels:** neither DuckDB nor Parquet written with nanoparquet keeps them. duckplyr refuses labelled data: "Can't convert column `trstplt` to relational". `haven::zap_labels()` first.

## Wrangling

Three ways to use it from R. What runs inside DuckDB:

| | duckplyr | dbplyr |
| --- | --- | --- |
| `if_else()`, `across()`, `%in%`, `left_join()` | yes | yes |
| `case_when()`, `str_detect()`, `pivot_longer()` | no | yes |
| `weighted.mean()`, `factor()` | no | no |

- **duckplyr** runs the rest in dplyr without saying so. The result is right, but the speed is gone. `Sys.setenv(DUCKPLYR_FALLBACK_INFO = TRUE)` reports it, `prudence = "stingy"` makes it an error.
- **dbplyr** with `duckdb::tbl_file()` translates more and stops with an error otherwise.
- **SQL** has everything, but is a second language.
- Rows come back in no fixed order: end with `arrange()`.
- Weighted mean: `sum(x * w) / sum(w)`, after dropping missing `x`.

## Checking

| Check | DuckDB | Seconds |
| --- | --- | --- |
| Profile of all 691 variables | `SUMMARIZE FROM 'ess11.parquet'` | 2.6 (tidyverse: 1.5, more code) |
| One row per person? | `GROUP BY cntry, idno HAVING count(*) > 1` | 0.01 |
| Two files, every value | `IS DISTINCT FROM`, a counter per variable | 3.4 |
| Rounds with different variables | `read_parquet('*.parquet', union_by_name = true)` | 2.7, all variables into one file |

- `SUMMARIZE` is short to write, not faster. It also used more memory than loading the `.sav`: 649 MB against 433.
- **Found by comparing the files:** the `.sav` and `.dta` differ in five text variables (`cntbrthd`, `mbrncntc`, `fbrncntc`, `lnghom1`, `lnghom2`). In the `.dta`, missing codes stay as text: `6666` for 45,534 people in `cntbrthd`, where the `.sav` has `NA`.

## Several rounds

Rounds 9, 10, and 11: 137,246 people, 1,137 variables in total, 309 in all three rounds.

- DuckDB combines them by variable name in one query. `list_rbind()` stops, because `domain` is a number in one round and text in another.
- The interview date is `inwyys` and others in round 9, `inwds` in rounds 10 and 11.
- 2 of the 309 shared variables have other value labels.

## Joins

Seconds (median), reading from Parquet:

| Join | dplyr | DuckDB |
| --- | --- | --- |
| 137,000 people with V-Dem, by country and year | 0.03 | 0.03 |
| 86,000 votes with PopuList, by party and year | 0.03 | 0.01 |
| 5.5 million people with V-Dem (stacked 40 times) | 0.58 | 0.05 |

The country and party tables are small, so dplyr is fast enough until there are millions of people. V-Dem gains more from Parquet than from DuckDB: 1,040 MB in R with all 4,618 columns, 20 MB as Parquet since 2000, and three columns load at once.

**Countries** are easy: `countrycode()` from ISO2 (ESS) to ISO3 (V-Dem). All matched, apart from 14 people without an interview date.

**Parties** go through [Party Facts](https://partyfacts.herokuapp.com/): ESS round, variable, and code → `partyfacts_id` ([essprt-all.csv](https://github.com/hdigital/partyfactsdata/tree/main/import/essprtv)) → [PopuList 4.0](https://popu-list.org/). The Manifesto Project has Party Facts IDs too (not tested). Without an error message, this goes wrong:

1. **Missing IDs match each other.** 44 of 268 PopuList parties have no Party Facts ID, and dplyr joins `NA` to `NA`: 376,686 rows instead of 86,264. Use `na_matches = "never"`; `relationship = "many-to-one"` stops with an error. SQL never matches missing values.
2. **Codes change.** 172 of 253 party codes mean another party (or alliance) in round 11 than in round 9. Never join on country and code alone.
3. **The key is older than the data.** It is from March 2025. In edition 4.3 of round 11, all votes from BG, EE, IL, LV, ME, SE, and UA are missing from it. Sweden was recoded: 7 and 8 swapped between the Left Party and the Sweden Democrats. Compare the party names in the ESS labels with the key.
4. **Alliances have their own ID.** Round 11 has "FIDESZ-KDNP" (6366), PopuList has Fidesz (1691). Hungary falls from 69% populist to 0%.
5. **Not covered looks like not populist.** PopuList has no IL, ME, MK, RS, or UA.
6. **Populist in some years only.** Fidesz since 2002, Podemos until 2019: `join_by(partyfacts_id, between(year, populist_start, populist_end))`.

dplyr is better at guarding a join (`relationship`, `unmatched`, `na_matches`). DuckDB is better at checking the result.

## When it helps

- many files with different variables, combined by name
- joins and summaries over millions of rows
- data that doesn't fit in memory: registers, web logs, the full GDELT
- the same question asked of the data many times, or from both R and Python
- comparing versions of a file, or raw against clean

Not for: a few survey rounds, anything that needs labels, or models and survey design, which run in R on the collected data.

## Setup that works

1. Read the `.sav` with haven: it handles the missing codes and labels.
2. Save the labels as their own table (variable, code, label), and the values as one Parquet file per round in `data/processed/`.
3. Check and combine the Parquet files in DuckDB, with SQL or dbplyr.
4. `collect()` the variables you need, turn codes into factors, and model in R.

Keep the Parquet files, not a `.duckdb` file: they open in R, Python, and DuckDB alike.

## Not tested

- All eleven ESS rounds. The large files repeat the same people, so they compress unusually well.
- Manifesto Project data.
- Data larger than memory.
