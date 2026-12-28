# Step 2: explore the training people only. Which candidates go with trust in politicians, in what shape,
# which say the same thing twice, and who did not answer. Run 01-prepare.R first.
#   Rscript scripts/predicting-political-trust-europe/02-explore.R
#
# Writes summaries (no individual answers) to content/writing/predicting-political-trust-europe/results/.
suppressPackageStartupMessages(library(tidyverse))

data_dir <- here::here("data/predicting-political-trust-europe")
results <- here::here("content/writing/predicting-political-trust-europe/results")
dir.create(results, showWarnings = FALSE)

variables <- readRDS(file.path(data_dir, "variables.rds"))
train <- readRDS(file.path(data_dir, "train.rds"))
people <- train$people
candidates <- variables |> filter(topic != "outcome")

r2 <- \(model) summary(model)$r.squared

# --- One predictor at a time ------------------------------------------------------------------------
# r2_line: a straight line. r2_any: any shape (one mean per answer, or per tenth for long scales).
# r_within: the correlation inside countries, after taking out every country's own average.
screen_one <- function(name) {
  x <- people[[name]]
  y <- people$trust
  ok <- !is.na(x)
  country <- people$country[ok]
  steps <- if (is.factor(x) || n_distinct(x[ok]) <= 11) factor(x[ok]) else factor(ntile(x[ok], 10))
  number <- if (is.factor(x)) NULL else x[ok]
  within <- \(v) v - ave(v, country)
  tibble(
    name,
    missing = mean(!ok),
    r = if (is.null(number)) NA else cor(number, y[ok]),
    r_within = if (is.null(number)) NA else cor(within(number), within(y[ok])),
    r2_line = if (is.null(number)) NA else r^2,
    r2_any = r2(lm(y[ok] ~ steps)),
    trust_if_answered = mean(y[ok]),
    trust_if_missing = if (sum(!ok) >= 100) mean(y[!ok]) else NA
  )
}
screening <- map(candidates$name, screen_one) |>
  list_rbind() |>
  left_join(select(variables, name, topic, label), by = "name") |>
  arrange(desc(r2_any))
write_csv(screening, file.path(results, "screening.csv"))

# --- Candidates that say the same thing twice --------------------------------------------------------
numeric <- people |> select(all_of(candidates$name[candidates$topic != "leak"])) |> select(where(is.numeric))
pairs <- correlation::correlation(numeric, p_adjust = "none") |>
  as_tibble() |>
  select(a = Parameter1, b = Parameter2, r) |>
  arrange(desc(abs(r)))
write_csv(filter(pairs, abs(r) >= 0.4), file.path(results, "pairs.csv"))

# --- Who did not answer ------------------------------------------------------------------------------
reasons <- train$why |>
  pivot_longer(everything(), names_to = "name", values_to = "reason") |>
  drop_na() |>
  count(name, reason) |>
  mutate(share = n / nrow(people))
write_csv(reasons, file.path(results, "missing-reasons.csv"))

by_country <- people |>
  summarise(across(c(income_decile, left_right, eu_further, sat_democracy), \(x) mean(is.na(x))), .by = country)
write_csv(by_country, file.path(results, "missing-by-country.csv"))

# --- What to print -----------------------------------------------------------------------------------
show <- \(x, n = Inf) {
  print(as.data.frame(slice_head(mutate(x, across(where(is.double), \(v) round(v, 3))), n = n)), right = FALSE)
}
cat("\nScreening\n")
show(select(screening, name, topic, r, r_within, r2_line, r2_any, missing, trust_if_missing))
cat("\nSay the same thing twice\n")
show(pairs, 30)
cat("\nWhy answers are missing, 2% or more\n")
show(filter(reasons, share >= 0.02) |> arrange(desc(share)))
usable <- candidates$name[candidates$topic != "leak"]
some_missing <- !complete.cases(people[usable])
cat(sprintf(
  "\nPeople with at least one gap: %.1f%%, without income and left-right: %.1f%%\n",
  100 * mean(some_missing),
  100 * mean(!complete.cases(people[setdiff(usable, c("income_decile", "left_right"))]))
))
cat(
  "Trust, no gap:",
  round(mean(people$trust[!some_missing]), 2),
  "| any gap:",
  round(mean(people$trust[some_missing]), 2),
  "\n"
)
