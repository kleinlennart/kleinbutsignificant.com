# Importing data into R: contenders (checked 2026-12-28)

For the import cluster on `/research-stack/`. Candidates and facts only; the picks are still open.

## What the main datasets ship as

| Dataset | Formats | Source |
| --- | --- | --- |
| ESS | sav, dta, csv (API beta also Parquet) | [ESS](https://www.europeansocialsurvey.org/news/article/way-you-access-our-data-changing), via search summary |
| ANES 2024 | sav, dta, csv | [ANES](https://electionstudies.org/data-center/2024-time-series-study/), via search summary |
| Eurobarometer | sav, dta; older studies por | [GESIS](https://dbk.gesis.org/dbksearch/SDesc2.asp?DB=E&no=7561), via search summary |
| CSES IMD | csv, rdata, sas7bdat, sav, dta, each zipped | [CSES](https://cses.org/data-download/cses-integrated-module-dataset-imd/), via search summary |
| WVS wave 7 | sav, dta, SAS, R, csv; zipped | [WVS](https://www.worldvaluessurvey.org/WVSContents.jsp?CMSID=Documentation), via search summary |
| GSS | SPSS, Stata, SAS | [NORC](https://gss.norc.org/us/en/gss/get-the-data.html) |
| V-Dem v16 | dta, csv, R, SPSS | [V-Dem](https://www.v-dem.net/data/the-v-dem-dataset/) |
| CHES | dta, csv | [CHES](https://www.chesdata.eu/ches-europe) |
| QoG Standard | dta, csv, sav; xlsx for the cross-section | [QoG](https://www.gu.se/en/quality-government/qog-data/data-downloads/standard-dataset) |
| OECD | csv from a URL (SDMX API, `format=csvfilewithlabels`) | [OECD](https://www.oecd.org/en/data/insights/data-explainers/2024/09/api.html), via search summary |

Not confirmed: Manifesto Project.

## Packages

CRAN version and release date from crandb.r-pkg.org. "Posit": named in the package's author list.

| Package | Version | Released | Posit | For |
| --- | --- | --- | --- | --- |
| readr | 2.2.0 | 2026-02-19 | yes | csv, tsv, fixed width |
| readxl | 1.6.0 | 2026-10-17 | yes | xls, xlsx |
| haven | 2.6.1 | 2026-12-18 | yes | sav, por, dta, sas7bdat |
| googlesheets4 | 1.1.3 | 2026-10-29 | yes | Google Sheets |
| nanoparquet | 0.5.2 | 2026-09-16 | yes | Parquet that fits in memory |
| duckplyr | 1.2.2 | 2026-10-22 | yes | files larger than memory, dplyr verbs |
| httr2 | 1.3.0 | 2026-07-13 | yes | web APIs |
| jsonlite | 2.1.0 | 2026-12-22 | no | JSON; installed with the tidyverse |
| rio | 1.3.1 | 2026-10-23 | no | one `import()` for everything |
| data.table | 1.18.6.1 | 2026-08-24 | no | `fread()` |
| arrow | 26.0.1.1 | 2026-11-21 | no | Parquet, Feather, larger than memory |
| openxlsx2 | 1.32 | 2026-12-08 | no | reading, writing and formatting xlsx |
| readODS | 2.3.6 | 2026-09-02 | no | LibreOffice ods |
| foreign | 0.8-92 | 2026-10-17 | no | ships with R; older formats |
| readstata13 | 0.11.0 | 2025-04-25 | no | dta |

## Worth knowing

- [rio](https://github.com/gesistsa/rio) is a wrapper: haven for SPSS, Stata and SAS, readxl for Excel, data.table for csv, nanoparquet for Parquet.
- [haven 2.6.0](https://github.com/tidyverse/haven/blob/main/NEWS.md): `read_*()` no longer reads zip or gz files, so unzip first. `n_max = 0` reads only the variables and labels, fast. New `meta()`.
- [readxl 1.6.0](https://github.com/tidyverse/readxl/blob/main/NEWS.md): `password` argument for encrypted xlsx files.
- readr reads several files at once into one data frame; `id` adds the file name as a column.
- [nanoparquet](https://github.com/r-lib/nanoparquet) has no dependencies, but always loads the data into memory and can't read from a URL.
- The [tidyverse](https://tidyverse.org/packages/) installs readxl, haven and jsonlite, but `library(tidyverse)` attaches only readr of the four.

## Tested on the real ESS

ESS round 11, edition 4.3 (50,116 people, 691 variables), with [test-import-ess.R](../../scripts/test-import-ess.R):

- With `user_na = TRUE`, `mean(trstplt, na.rm = TRUE)` counts the missing codes: 4.81 instead of 3.52 (3.37 weighted). Serbia goes from rank 21 to 2 of 30 countries.
- `read_csv()` guesses `rshipa15` as `TRUE`/`FALSE` from the first 1,000 rows. Its only value is in row 27,739 and becomes `NA`; `guess_max = Inf` fixes it.
- `.rds` is 280 MB uncompressed and 13 MB with `compress = "gz"`; Parquet is 12 MB.
