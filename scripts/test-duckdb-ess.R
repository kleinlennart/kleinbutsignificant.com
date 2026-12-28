# Is DuckDB worth it for loading, wrangling, and checking survey data? Compares it with the
# tidyverse on the real European Social Survey. Findings: docs/research/duckdb.md
#   Rscript scripts/test-duckdb-ess.R
#
# Needs data/ess/ESS11e04_3.{sav,dta,csv} (see scripts/test-import-ess.R). Several rounds and joins:
# scripts/test-duckdb-joins.R. Takes about a minute. The numbers used in the DuckDB post go to
# content/writing/duckdb-for-social-science/ess.csv: counts and seconds, no survey data.
suppressPackageStartupMessages(library(tidyverse))
Sys.setenv(DUCKPLYR_FALLBACK_COLLECT = "0")

file <- \(ext) here::here(paste0("data/ess/ESS11e04_3.", ext))
stopifnot(file.exists(file("sav")), file.exists(file("dta")), file.exists(file("csv")))
dir <- tempfile("duck")
dir.create(dir)
one <- file.path(dir, "ess11.parquet") # the round as it is
stata <- file.path(dir, "stata.parquet")
many <- file.path(dir, "stacked.parquet") # stacked 11 times, to imitate many rounds

con <- DBI::dbConnect(duckdb::duckdb(shared_home = FALSE))
sql <- \(...) DBI::dbGetQuery(con, sprintf(...))
run <- \(...) invisible(DBI::dbExecute(con, sprintf(...)))

seconds <- function(label, code, runs = 3) {
  code <- substitute(code)
  env <- parent.frame()
  times <- replicate(runs, system.time(eval(code, env))[[3]])
  cat(sprintf("%-44s %.3f\n", label, median(times)))
  invisible(median(times))
}
plain <- \(d) lapply(d, \(x) if (is.character(x)) as.character(x) else as.numeric(x)) # no labels
same <- \(a, b) isTRUE(all.equal(plain(a), plain(b)))

ess <- haven::read_sav(file("sav"))
nanoparquet::write_parquet(ess, one)
nanoparquet::write_parquet(haven::read_dta(file("dta")), stata)
run("COPY (SELECT t.* FROM '%s' t, range(11)) TO '%s' (FORMAT parquet)", one, many)
cat(sprintf(
  "%d rows, %d columns. MB: in R %.0f, Parquet %.0f, stacked %.0f\n",
  nrow(ess),
  ncol(ess),
  as.numeric(object.size(ess)) / 1e6,
  file.size(one) / 1e6,
  file.size(many) / 1e6
))

# Load -----------------------------------------------------------------------------------------
cat("\n== load five variables and average them by country, seconds (median of 3)\n")
five <- c("cntry", "trstplt", "eduyrs", "anweight", "idno")
means <- function(data) {
  data |>
    filter(trstplt <= 10) |> # also drops the codes 77 and 88, which the CSV still has
    summarise(.by = cntry, trust = sum(trstplt * anweight) / sum(anweight), n = n()) |>
    arrange(cntry) |>
    collect()
}
means_sql <- \(from) {
  sql(
    "SELECT cntry, sum(trstplt * anweight) / sum(anweight) AS trust, count(*) AS n
     FROM %s WHERE trstplt <= 10 GROUP BY cntry ORDER BY cntry",
    from
  )
}
from_csv <- \() read_csv(file("csv"), col_select = all_of(five), show_col_types = FALSE)
from_parquet <- \(path) nanoparquet::read_parquet(path, col_select = five)
duck <- \(path) duckplyr::read_parquet_duckdb(path, prudence = "stingy")
truth <- means(haven::read_sav(file("sav"), col_select = all_of(five)))
stopifnot(
  same(truth, means(from_csv())),
  same(truth, means(from_parquet(one))),
  same(truth, means(duck(one))),
  same(truth, means_sql(sprintf("'%s'", one))),
  same(truth, means_sql(sprintf("'%s'", file("csv"))))
)
sav <- seconds(".sav, haven", means(haven::read_sav(file("sav"), col_select = all_of(five))))
csv <- seconds(".csv, readr", means(from_csv()))
seconds(".csv, DuckDB", means_sql(sprintf("'%s'", file("csv"))))
seconds(
  ".csv, DuckDB, types from 1,000 rows",
  means_sql(sprintf("read_csv('%s', sample_size = 1000)", file("csv")))
)
parquet <- seconds("Parquet, nanoparquet + dplyr", means(from_parquet(one)))
seconds("Parquet, duckplyr", means(duck(one)))
duckdb <- seconds("Parquet, DuckDB SQL", means_sql(sprintf("'%s'", one)))
seconds("stacked Parquet, nanoparquet + dplyr", means(from_parquet(many)))
seconds("stacked Parquet, duckplyr", means(duck(many)))
seconds("stacked Parquet, DuckDB SQL", means_sql(sprintf("'%s'", many)))

# Wrangle --------------------------------------------------------------------------------------
cat("\n== does it run in DuckDB?           duckplyr  dbplyr\n")
runs <- function(label, step) {
  ok <- \(data) {
    tryCatch(
      {
        collect(step(data))
        "yes"
      },
      error = \(e) "no"
    )
  } # styler: off
  cat(sprintf("%-36s %-9s %s\n", label, ok(duck(one)), ok(duckdb::tbl_file(con, one))))
}
runs("if_else()", \(d) d |> mutate(old = if_else(agea > 60, 1, 0)) |> count(old))
runs("case_when()", \(d) d |> mutate(old = case_when(agea > 60 ~ 1, .default = 0)) |> count(old))
runs("across()", \(d) d |> summarise(across(c(trstplt, eduyrs), \(x) mean(x, na.rm = TRUE))))
runs("weighted.mean()", \(d) d |> summarise(m = weighted.mean(trstplt, anweight, na.rm = TRUE)))
runs("factor()", \(d) d |> mutate(sex = factor(gndr)) |> count(sex))
runs("%in%", \(d) d |> filter(cntry %in% c("DE", "FR")) |> count(cntry))
runs("str_detect()", \(d) d |> filter(str_detect(cntry, "^D")) |> count(cntry))
runs("left_join()", \(d) d |> select(cntry, idno) |> left_join(count(d, cntry), by = "cntry"))
runs("pivot_longer()", \(d) {
  d |> select(idno, trstplt, trstprl) |> pivot_longer(c(trstplt, trstprl))
})
labelled <- tryCatch(
  {
    collect(duckplyr::as_duckdb_tibble(ess["trstplt"]))
    "yes"
  }, # styler: off
  error = conditionMessage
)
cat("haven data straight into duckplyr:", labelled, "\n")

# Check ----------------------------------------------------------------------------------------
cat("\n== quality checks, seconds (median of 3)\n")
seconds("SUMMARIZE: profile of all columns", sql("SUMMARIZE FROM '%s'", one))
seconds("the same in the tidyverse, after loading", {
  ess |>
    haven::zap_labels() |>
    select(where(is.numeric)) |>
    summarise(across(
      everything(),
      list(
        min = \(x) suppressWarnings(min(x, na.rm = TRUE)),
        max = \(x) suppressWarnings(max(x, na.rm = TRUE)),
        mean = \(x) mean(x, na.rm = TRUE),
        sd = \(x) sd(x, na.rm = TRUE),
        n = n_distinct,
        na = \(x) mean(is.na(x)),
        q = \(x) median(x, na.rm = TRUE)
      )
    ))
})
profile <- sql("SUMMARIZE FROM '%s'", one)
print(filter(profile, column_name %in% c("trstplt", "agea"))[c(1:5, 7, 12)])
cat("columns that are completely empty:", sum(profile$null_percentage == 100), "\n")

seconds("one row per person?", {
  sql("SELECT cntry, idno FROM '%s' GROUP BY ALL HAVING count(*) > 1", one)
})
cat("duplicates:", nrow(sql("SELECT cntry, idno FROM '%s' GROUP BY ALL HAVING count(*) > 1", one)))
cat(", in the stacked file:")
cat(nrow(sql("SELECT cntry, idno FROM '%s' GROUP BY ALL HAVING count(*) > 1", many)), "\n")

cat("\n.sav against .dta, every value of every variable, matched by country and person:\n")
differences <- function() {
  # One query with a counter per variable. IS DISTINCT FROM also sees NA against a value.
  counters <- sprintf('count(*) FILTER (a."%1$s" IS DISTINCT FROM b."%1$s") AS "%1$s"', names(ess))
  sql(
    "SELECT %s FROM '%s' a FULL JOIN '%s' b ON a.cntry = b.cntry AND a.idno = b.idno",
    toString(counters),
    one,
    stata
  ) |>
    pivot_longer(everything(), names_to = "variable", values_to = "rows") |>
    filter(rows > 0) |>
    arrange(desc(rows))
}
seconds("compare", differences())
differing <- differences()
print(differing)
cat("why: text variables keep their missing codes in the .dta\n")
print(sql("SELECT cntbrthd, count(*) AS n FROM '%s' GROUP BY ALL ORDER BY n DESC LIMIT 3", stata))
print(sql("SELECT cntbrthd, count(*) AS n FROM '%s' GROUP BY ALL ORDER BY n DESC LIMIT 3", one))

not_applicable <- sql("SELECT count(*) AS n FROM '%s' WHERE cntbrthd = '6666'", stata)$n
tribble(
  ~name                 , ~value          ,
  "people"              , nrow(ess)       ,
  "seconds_sav"         , sav             ,
  "seconds_csv"         , csv             ,
  "seconds_parquet"     , parquet         ,
  "seconds_duckdb"      , duckdb          ,
  "variables_differing" , nrow(differing) ,
  "birth_country_6666"  , not_applicable
) |>
  mutate(value = round(value, 3)) |>
  write_csv(here::here("content/writing/duckdb-for-social-science/ess.csv"))

DBI::dbDisconnect(con)
unlink(dir, recursive = TRUE)
