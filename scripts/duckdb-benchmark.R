# Times the same task in dplyr and in DuckDB (through dbplyr) on made-up survey data of growing
# size. Writes the numbers for the chart in content/writing/duckdb-for-social-science/.
#   Rscript scripts/duckdb-benchmark.R
# Takes about a minute. Numbers in the post are from an Apple M3 Pro.
suppressPackageStartupMessages(library(tidyverse))

dir <- tempfile("bench")
dir.create(dir)
con <- DBI::dbConnect(duckdb::duckdb(shared_home = FALSE))
run <- \(...) invisible(DBI::dbExecute(con, sprintf(...)))

# The task: average trust by country and year, weighted, from a Parquet file.
columns <- c("cntry", "year", "trust", "weight")
average <- function(data) {
  data |>
    filter(!is.na(trust)) |>
    summarise(
      .by = c(cntry, year),
      trust = sum(trust * weight) / sum(weight)
    ) |>
    arrange(cntry, year) |>
    collect()
}
with_dplyr <- \(file) average(nanoparquet::read_parquet(file, col_select = columns))
with_duckdb <- \(file) average(duckdb::tbl_file(con, file))

results <- map(c(1e4, 3e4, 1e5, 3e5, 1e6, 3e6, 1e7), \(n) {
  file <- file.path(dir, "survey.parquet")
  run("SELECT setseed(0.42)")
  run(
    "COPY (
       SELECT i AS id, 'C' || lpad((random() * 29)::INT::VARCHAR, 2, '0') AS cntry,
         (2002 + 2 * (random() * 11)::INT)::DOUBLE AS year,
         CASE WHEN random() < 0.05 THEN NULL ELSE (random() * 10)::INT::DOUBLE END AS trust,
         0.2 + random() AS weight, (15 + random() * 75)::INT::DOUBLE AS age,
         random() AS a, random() AS b, random() AS c, random() AS d
       FROM range(%.0f) t(i)
     ) TO '%s' (FORMAT parquet)",
    n,
    file
  )
  a <- with_dplyr(file)
  b <- with_duckdb(file)
  stopifnot(isTRUE(all.equal(as.data.frame(a), as.data.frame(b), check.attributes = FALSE)))
  time <- \(f) median(replicate(5, system.time(f(file))[[3]]))
  tibble(rows = n, tool = c("dplyr", "DuckDB"), seconds = c(time(with_dplyr), time(with_duckdb)))
}) |>
  list_rbind()

DBI::dbDisconnect(con)
unlink(dir, recursive = TRUE)
out <- here::here("content/writing/duckdb-for-social-science/timings.csv")
results <- mutate(results, seconds = round(seconds, 3))
write_csv(results, out)
print(pivot_wider(results, names_from = tool, values_from = seconds))
