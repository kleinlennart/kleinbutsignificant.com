# Runs the steps of content/writing/import-data-r/ on the real European Social Survey and prints
# the numbers the post quotes. Stops if a step no longer works, e.g. after a package upgrade.
#   Rscript scripts/test-import-ess.R
#
# Needs ESS round 11, edition 4.3, as .sav, .dta and .csv in data/ess/ (not in git: ESS asks to
# link to its portal instead of hosting copies). Free download with a login:
#   https://ess.sikt.no/en/study/412db4fe-c77a-4e98-8ea4-6c19007f551b/
suppressPackageStartupMessages(library(tidyverse))

file <- \(ext) here::here(paste0("data/ess/ESS11e04_3.", ext))
missing <- Filter(\(ext) !file.exists(file(ext)), c("sav", "dta", "csv"))
if (length(missing)) {
  stop("Not in data/ess/: ESS11e04_3.", paste(missing, collapse = ", ."))
}
five <- c("cntry", "agea", "gndr", "trstplt", "anweight")

# Look before you load
header <- haven::read_sav(file("sav"), n_max = 0) |>
  map_chr(\(x) attr(x, "label")) |>
  enframe("variable", "label")
stopifnot(all(c(five, "idno", "stratum", "psu") %in% header$variable))

# The same data in all three formats, with the missing codes already NA in .sav and .dta
ess <- haven::read_sav(file("sav"))
stata <- haven::read_dta(file("dta"))
csv <- read_csv(file("csv"), show_col_types = FALSE, guess_max = Inf)
stopifnot(
  identical(dim(ess), dim(stata)),
  identical(dim(ess), dim(csv)),
  sum(is.na(ess$trstplt)) == sum(is.na(stata$trstplt)),
  sum(is.na(ess$trstplt)) == sum(csv$trstplt > 10),
  nrow(problems(csv)) == 0
)
cat(nrow(ess), "people,", ncol(ess), "variables\n")

# Labels: factors keep levels that nobody has
gender <- as_factor(ess$gndr)
stopifnot("No answer" %in% levels(gender), nlevels(fct_drop(gender)) == 2)

# Missing codes: is.na() is TRUE, but mean() counts them
codes <- haven::read_sav(file("sav"), user_na = TRUE, col_select = c(cntry, trstplt))
stopifnot(sum(is.na(codes$trstplt)) == sum(is.na(ess$trstplt)))
cat("\nTrust in politicians, codes counted and not:\n")
print(c(
  wrong = mean(codes$trstplt, na.rm = TRUE),
  right = mean(ess$trstplt, na.rm = TRUE),
  weighted = weighted.mean(ess$trstplt, ess$anweight, na.rm = TRUE)
))
codes |>
  mutate(cntry = as.character(cntry), trust = as.numeric(trstplt)) |>
  summarise(wrong = mean(trust), right = mean(trust[trust <= 10]), .by = cntry) |>
  mutate(rank_wrong = min_rank(-wrong), rank_right = min_rank(-right), countries = n()) |>
  filter(cntry == "RS") |>
  print()

# CSV: a nearly empty column is guessed as TRUE/FALSE, and its one answer becomes NA
guessed <- suppressWarnings(read_csv(file("csv"), show_col_types = FALSE))
cat("\nColumn guessed wrong:", names(csv)[problems(guessed)$col], "\n")
stopifnot(is.logical(guessed$rshipa15), sum(!is.na(csv$rshipa15)) == 1)

# Sizes
saved <- c(rds = "none", rds_gz = "gz") |>
  imap(\(compress, name) {
    path <- file.path(tempdir(), name)
    write_rds(ess, path, compress = compress)
    path
  })
stopifnot(identical(dim(read_rds(saved$rds_gz)), dim(ess)))
parquet <- file.path(tempdir(), "ess.parquet")
nanoparquet::write_parquet(ess, parquet)
cat("\nMB:\n")
print(round(map_dbl(c(saved, parquet = parquet), file.size) / 1e6))

# Seconds, median of 5
seconds <- \(read) median(replicate(5, system.time(read())[["elapsed"]]))
cat("\nSeconds:\n")
print(c(
  sav = seconds(\() haven::read_sav(file("sav"))),
  sav_header = seconds(\() haven::read_sav(file("sav"), n_max = 0)),
  sav_five = seconds(\() haven::read_sav(file("sav"), col_select = all_of(five))),
  csv = seconds(\() suppressWarnings(read_csv(file("csv"), show_col_types = FALSE))),
  rds = seconds(\() read_rds(saved$rds)),
  rds_gz = seconds(\() read_rds(saved$rds_gz)),
  parquet = seconds(\() nanoparquet::read_parquet(parquet)),
  parquet_five = seconds(\() nanoparquet::read_parquet(parquet, col_select = five))
))
cat("\nAll steps work.\n")
