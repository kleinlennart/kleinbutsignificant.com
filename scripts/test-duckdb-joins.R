# Combines ESS rounds 9, 10, and 11 and matches them with country and party data, in dplyr and in
# DuckDB: same results? how fast? what goes wrong? Findings: docs/research/duckdb.md
#   Rscript scripts/test-duckdb-joins.R
#
# Needs, all in data/ (not in git):
#   ess/{ESS9e03_3,ESS10e03_3,ESS11e04_3}.sav   https://ess.sikt.no (login)
#   vdem/vdem.RData                             https://github.com/vdeminstitute/vdemdata
#   partyfacts/essprt-all.csv, ESS party codes by round and variable
#     https://github.com/hdigital/partyfactsdata/tree/main/import/essprtv
#   populist/populist-4.0.csv                   https://popu-list.org
suppressPackageStartupMessages(library(tidyverse))

dir <- tempfile("joins")
dir.create(dir)
con <- DBI::dbConnect(duckdb::duckdb(shared_home = FALSE))
sql <- \(...) as_tibble(DBI::dbGetQuery(con, sprintf(...)))
run <- \(...) invisible(DBI::dbExecute(con, sprintf(...)))
seconds <- function(label, code, runs = 5) {
  code <- substitute(code)
  env <- parent.frame()
  times <- replicate(runs, system.time(eval(code, env))[[3]])
  cat(sprintf("%-48s %.3f\n", label, median(times)))
}

# Combine the rounds ---------------------------------------------------------------------------
cat("== rounds 9, 10, and 11\n")
names_ess <- c("ESS9e03_3", "ESS10e03_3", "ESS11e04_3")
rounds <- map(here::here("data/ess", paste0(names_ess, ".sav")), haven::read_sav)
paths <- file.path(dir, paste0(names_ess, ".parquet"))
walk2(rounds, paths, nanoparquet::write_parquet)
all_rounds <- sprintf("read_parquet('%s/ESS*.parquet', union_by_name = true)", dir)
shared <- reduce(map(rounds, names), intersect)
cat("variables:", map_int(rounds, ncol), "| in all three:", length(shared))
cat(" | in any:", length(reduce(map(rounds, names), union)), "\n")
bind <- try(list_rbind(map(paths, nanoparquet::read_parquet)), silent = TRUE)
cat("bind_rows of everything:", if (inherits(bind, "try-error")) "error, types differ" else "ok", "\n")
type_of <- \(v) map_chr(rounds, \(d) typeof(d[[v]]))
print(keep(set_names(shared), \(v) n_distinct(type_of(v)) > 1) |> names())
seconds(
  "DuckDB, all variables into one Parquet file",
  {
    run("COPY (FROM %s) TO '%s/all.parquet' (FORMAT parquet)", all_rounds, dir)
  },
  runs = 1
)
print(sql(
  "SELECT essround, count(DISTINCT cntry) AS countries, count(*) AS n FROM '%s/all.parquet' GROUP BY ALL ORDER BY 1",
  dir
))
labels_of <- function(data, v) {
  l <- sort(attr(data[[v]], "labels"))
  paste(l, names(l), collapse = "|")
}
cat("shared variables with other value labels:")
cat(sum(map_lgl(shared, \(v) n_distinct(map_chr(rounds, labels_of, v)) > 1)), "of", length(shared), "\n")

# Countries: V-Dem by country and year ---------------------------------------------------------
cat("\n== V-Dem by country and year of interview\n")
load(here::here("data/vdem/vdem.RData"))
cat(sprintf("V-Dem: %d rows, %d columns, %.0f MB in R", nrow(vdem), ncol(vdem), as.numeric(object.size(vdem)) / 1e6))
nanoparquet::write_parquet(filter(vdem, year >= 2000), file.path(dir, "vdem.parquet"))
cat(sprintf(", since 2000 as Parquet %.0f MB\n", file.size(file.path(dir, "vdem.parquet")) / 1e6))
rm(vdem)

# Round 9 has the year of the interview, rounds 10 and 11 a date.
year_of <- \(d) if ("inwyys" %in% names(d)) as.numeric(d$inwyys) else year(d$inwds)
people <- map(rounds, \(d) {
  d |> transmute(across(c(cntry, idno, essround, trstplt, anweight), haven::zap_labels), year = year_of(d))
}) |>
  list_rbind() |>
  mutate(across(everything(), \(x) {
    attributes(x) <- NULL
    x
  })) # haven's leftovers
people$iso3 <- countrycode::countrycode(people$cntry, "iso2c", "iso3c", warn = FALSE)
cat("ESS codes without an ISO3 code:", unique(people$cntry[is.na(people$iso3)]), "\n")
nanoparquet::write_parquet(people, file.path(dir, "people.parquet"))

vdem_columns <- c("country_text_id", "year", "v2x_libdem")
country_r <- function(file = "people") {
  countries <- nanoparquet::read_parquet(file.path(dir, "vdem.parquet"), col_select = vdem_columns)
  nanoparquet::read_parquet(file.path(dir, paste0(file, ".parquet"))) |>
    left_join(countries, by = c("iso3" = "country_text_id", "year"), relationship = "many-to-one") |>
    summarise(.by = c(cntry, essround), libdem = mean(v2x_libdem), n = n()) |>
    arrange(cntry, essround)
}
country_sql <- function(file = "people") {
  sql(
    "SELECT cntry, essround, avg(v2x_libdem) AS libdem, count(*) AS n
     FROM '%1$s/%2$s.parquet' p
     LEFT JOIN '%1$s/vdem.parquet' v ON p.iso3 = v.country_text_id AND p.year = v.year
     GROUP BY ALL ORDER BY cntry, essround",
    dir,
    file
  )
}
r <- country_r()
stopifnot(isTRUE(all.equal(r$n, as.numeric(country_sql()$n))))
seconds("nanoparquet + dplyr", country_r())
seconds("DuckDB", country_sql())
cat(
  "people without a match:",
  sum(is.na(
    left_join(
      people,
      nanoparquet::read_parquet(file.path(dir, "vdem.parquet"), col_select = vdem_columns),
      by = c("iso3" = "country_text_id", "year")
    )$v2x_libdem
  )),
  "| without an interview date:",
  sum(is.na(people$year)),
  "\n"
)

# The same join with 40 times the people: when does the size matter?
run("COPY (SELECT p.* FROM '%1$s/people.parquet' p, range(40)) TO '%1$s/large.parquet' (FORMAT parquet)", dir)
cat(sprintf("\n%.1f million people instead of %.2f\n", 40 * nrow(people) / 1e6, nrow(people) / 1e6))
seconds("nanoparquet + dplyr", country_r("large"), runs = 3)
seconds("DuckDB", country_sql("large"), runs = 3)

# Parties: PopuList through Party Facts ----------------------------------------------------------
cat("\n== PopuList by party\n")
votes <- map(rounds, \(d) {
  d |>
    select(cntry, idno, essround, anweight, matches("^prtv")) |>
    mutate(across(everything(), \(x) {
      attributes(x) <- NULL
      x
    })) |>
    mutate(year = year_of(d)) |>
    pivot_longer(matches("^prtv"), names_to = "variable", values_to = "code", values_drop_na = TRUE)
}) |>
  list_rbind()
key <- read_csv(here::here("data/partyfacts/essprt-all.csv"), show_col_types = FALSE) |>
  select(essround, variable = ess_variable, code = ess_party_id, party = ess_party, partyfacts_id, country)
populist <- read_delim(here::here("data/populist/populist-4.0.csv"), delim = ";", show_col_types = FALSE)
walk2(list(votes, key, populist), c("votes", "key", "populist"), \(d, n) {
  nanoparquet::write_parquet(as.data.frame(d), file.path(dir, paste0(n, ".parquet")))
})
cat(
  "votes:",
  nrow(votes),
  "| people with several votes:",
  nrow(filter(count(votes, cntry, idno, essround), n > 1)),
  "\n"
)
cat("duplicate keys: ESS key", nrow(filter(count(key, essround, variable, code), n > 1)))
cat(", PopuList", nrow(filter(count(populist, partyfacts_id), n > 1, !is.na(partyfacts_id))), "\n")

party_r <- function() {
  read <- \(n) nanoparquet::read_parquet(file.path(dir, paste0(n, ".parquet")))
  read("votes") |>
    left_join(read("key"), by = c("essround", "variable", "code"), relationship = "many-to-one") |>
    left_join(
      read("populist") |> filter(populist == 1),
      by = join_by(partyfacts_id, between(year, populist_start, populist_end)), # populist that year?
      na_matches = "never", # by default, NA matches NA
      relationship = "many-to-one"
    ) |>
    summarise(
      .by = c(cntry, essround),
      n = n(),
      no_party_id = sum(is.na(partyfacts_id)),
      populist = sum(anweight * coalesce(populist, 0)) / sum(anweight)
    ) |>
    arrange(cntry, essround)
}
party_sql <- function() {
  sql(
    "SELECT v.cntry, v.essround, count(*) AS n, count(*) FILTER (k.partyfacts_id IS NULL) AS no_party_id,
       sum(anweight * coalesce(p.populist, 0)) / sum(anweight) AS populist
     FROM '%1$s/votes.parquet' v
     LEFT JOIN '%1$s/key.parquet' k USING (essround, variable, code)
     LEFT JOIN '%1$s/populist.parquet' p ON p.populist = 1 AND k.partyfacts_id = p.partyfacts_id
       AND v.year BETWEEN p.populist_start AND p.populist_end
     GROUP BY ALL ORDER BY v.cntry, v.essround",
    dir
  )
}
r <- party_r()
d <- party_sql()
stopifnot(isTRUE(all.equal(r$n, as.numeric(d$n))), isTRUE(all.equal(r$populist, d$populist)))
seconds("nanoparquet + dplyr", party_r())
seconds("DuckDB", party_sql())
cat("rows after the joins:", sum(r$n), "| without a Party Facts ID:", sum(r$no_party_id), "\n")
print(as_tibble(filter(r, cntry %in% c("DE", "FR", "HU", "IT", "NL"))), n = 20)

cat("\nwhat goes wrong\n")
votes_id <- left_join(votes, key, by = c("essround", "variable", "code"))
naive <- left_join(votes_id, populist, by = "partyfacts_id", relationship = "many-to-many")
cat("1. rows when NA matches NA, dplyr's default:", nrow(naive), "instead of", nrow(votes), "\n")
cat("   PopuList parties without a Party Facts ID:", sum(is.na(populist$partyfacts_id)), "of", nrow(populist), "\n")
covered <- countrycode::countrycode(unique(populist$country_name), "country.name", "iso2c")
cat("2. countries PopuList doesn't cover, which look like 0% populist:")
cat(setdiff(unique(votes$cntry), covered), "\n")
cat("3. votes for parties that are populist only in some years:")
cat(
  sum(
    votes_id$partyfacts_id %in%
      filter(populist, populist == 1, populist_start > 1900 | populist_end < 2100)$partyfacts_id &
      !is.na(votes_id$partyfacts_id)
  ),
  "\n"
)
cat("4. votes without a Party Facts ID, largest groups:\n")
print(votes_id |> filter(is.na(partyfacts_id)) |> count(cntry, essround, code, party, sort = TRUE) |> head(8))
codes <- key |>
  filter(str_detect(variable, "^prtv"), essround %in% c(9, 11), !is.na(partyfacts_id)) |>
  mutate(cntry = country, vote = str_extract(variable, "\\d$")) |> # Germany and Lithuania: 2 and 3 votes
  summarise(
    .by = c(cntry, vote, code),
    rounds = n_distinct(essround),
    parties = n_distinct(partyfacts_id)
  ) |>
  filter(rounds == 2)
cat("5. codes that mean another party in round 11 than in round 9:")
cat(sum(codes$parties > 1), "of", nrow(codes), "\n")
cat("6. alliances have their own ID. Hungary, round 11, is 0% populist because of:\n")
print(votes_id |> filter(cntry == "HU", str_detect(party, "(?i)fidesz")) |> count(essround, party, partyfacts_id))

# The ESS file brings its own party names: do they agree with the key?
own <- map(rounds, \(d) {
  variables <- str_subset(names(d), "^prtv")
  map(variables, \(v) {
    l <- attr(d[[v]], "labels")
    tibble(essround = d$essround[[1]], variable = v, code = unname(l), own_name = names(l))
  }) |>
    list_rbind()
}) |>
  list_rbind()
letters_only <- \(x) str_remove_all(str_to_lower(stringi::stri_trans_general(x, "Latin-ASCII")), "[^a-z]")
checked <- votes |>
  count(cntry, essround, variable, code) |>
  left_join(own, by = c("essround", "variable", "code")) |>
  left_join(key, by = c("essround", "variable", "code")) |>
  mutate(
    state = case_when(
      is.na(party) ~ "not in the key",
      letters_only(party) == letters_only(own_name) ~ "same name",
      .default = "other name"
    )
  )
cat("7. party names in the ESS file against the key:\n")
print(summarise(checked, .by = state, parties = n(), votes = sum(n)))
print(
  checked |> filter(state == "other name") |> select(cntry, essround, code, own_name, party, n),
  n = 12,
  width = 170
)
cat("   countries and rounds where most votes are not in the key:\n")
print(
  checked |>
    summarise(.by = c(cntry, essround, variable), missing = sum(n[state == "not in the key"]) / sum(n)) |>
    filter(missing > 0.5)
)

DBI::dbDisconnect(con)
unlink(dir, recursive = TRUE)
