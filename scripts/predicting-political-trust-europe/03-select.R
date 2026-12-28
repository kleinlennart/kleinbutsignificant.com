# Step 3: how much do the candidates add together? Compares sets of predictors for a linear model with
# 10-fold cross validation inside the training people. Run 01-prepare.R first.
#   Rscript scripts/predicting-political-trust-europe/03-select.R
#
# Gaps are filled with the median here, only to compare sets on the same people. How to treat missing
# answers is the next step. Writes selection-*.csv to the results/ folder of the post.
suppressPackageStartupMessages(library(tidyverse))

data_dir <- here::here("data/predicting-political-trust-europe")
results <- here::here("content/writing/predicting-political-trust-europe/results")
variables <- readRDS(file.path(data_dir, "variables.rds"))
people <- readRDS(file.path(data_dir, "train.rds"))$people
y <- people$trust

fill <- \(x) if (is.factor(x)) fct_drop(fct_na_value_to_level(x, "missing")) else replace_na(x, median(x, na.rm = TRUE))
items <- people |>
  select(country, all_of(variables$name[variables$topic != "outcome"])) |>
  mutate(
    country = factor(country),
    news_minutes = pmin(news_minutes, 180),
    education = pmin(education, 25),
    across(everything(), fill)
  )

# Questions that measure one thing become one scale: the average of the answers
scales <- list(
  social_trust = c("people_trust", "people_fair", "people_helpful"),
  system_responsive = c("have_say", "have_influence"),
  political_confidence = c("able_active", "confident_active"),
  immigration_good = c("immigration_economy", "immigration_culture", "immigration_country"),
  immigration_allow = c("allow_same", "allow_different", "allow_poorer"),
  gay_rights = c("gay_free", "gay_not_ashamed", "gay_adoption")
)
features <- bind_cols(items, map(scales, \(s) rowMeans(items[s])))
leak <- variables$name[variables$topic == "leak"]
single <- setdiff(names(items), c("country", leak))
merged <- c(setdiff(single, unlist(scales)), names(scales))

# --- Fast cross validation -------------------------------------------------------------------------
# A linear model only needs X'X and X'y. Summed once per fold, any set of columns is one small solve().
X <- model.matrix(~., features)
owner <- c("(Intercept)", names(features))[attr(X, "assign") + 1] # which feature each column belongs to
X[, -1] <- scale(X[, -1])
set.seed(2026)
folds <- 10
fold <- sample(rep(seq_len(folds), length.out = nrow(X)))
gram <- map(seq_len(folds), \(k) crossprod(cbind(X, y)[fold == k, ]))
total <- reduce(gram, `+`)
last <- ncol(X) + 1

# RMSE in every fold for a set of features. The country is always in the model.
cv_folds <- function(set) {
  cols <- which(owner %in% c("(Intercept)", "country", set))
  map_dbl(seq_len(folds), \(k) {
    learn <- total - gram[[k]]
    b <- solve(learn[cols, cols], learn[cols, last])
    test <- gram[[k]]
    sse <- test[last, last] - 2 * sum(b * test[cols, last]) + sum(b * (test[cols, cols] %*% b))
    sqrt(sse / sum(fold == k))
  })
}
score <- \(set) mean(cv_folds(set))

# The shortcut has to agree with lm()
check <- c("sat_government", "voted", "social_trust")
by_lm <- map_dbl(seq_len(folds), \(k) {
  model <- lm(y ~ ., data = features[c("country", check)], subset = fold != k)
  sqrt(mean((y[fold == k] - predict(model, features[fold == k, ]))^2))
})
stopifnot("The fast cross validation differs from lm()" = all.equal(by_lm, cv_folds(check)))

# --- Compare sets ----------------------------------------------------------------------------------
# Add the feature that helps most, one at a time. Not a test of significance: only a ranking.
path <- character()
steps <- tibble(added = "country only", features = 0L, rmse = score(character()))
while (length(path) < 25) {
  left <- setdiff(merged, path)
  scores <- map_dbl(left, \(new) score(c(path, new)))
  path <- c(path, left[which.min(scores)])
  steps <- add_row(steps, added = last(path), features = length(path), rmse = min(scores))
}
write_csv(steps, file.path(results, "selection-path.csv"))

sets <- list(
  "All single questions" = single,
  "All, similar questions as scales" = merged,
  "First 10 of the path" = path[1:10],
  "First 15 of the path" = path[1:15],
  "First 20 of the path" = path[1:20],
  "Background only" = variables$name[variables$topic == "background"],
  "All plus the six trust questions" = c(merged, leak),
  "Only trust in parties" = "trust_parties"
)
compared <- tibble(set = names(sets), features = lengths(sets), rmse = map_dbl(sets, score)) |>
  mutate(r2 = 1 - rmse^2 / mean((y - mean(y))^2))
write_csv(compared, file.path(results, "selection-sets.csv"))

full <- score(merged)
unique_part <- tibble(feature = merged, rmse_lost = map_dbl(merged, \(f) score(setdiff(merged, f))) - full) |>
  arrange(desc(rmse_lost))
write_csv(unique_part, file.path(results, "selection-unique.csv"))

# --- Shapes a straight line misses -----------------------------------------------------------------
# For each number: does a curve help, or a slope of its own in every country? Added to the 15 features.
# The base is the residual sum over the same folds, so the gains are comparable.
top <- path[1:15]
base_cols <- which(owner %in% c("(Intercept)", "country", top))
cv_extra <- function(name, extra) {
  Z <- cbind(X[, union(base_cols, which(owner == name))], extra)
  parts <- map(seq_len(folds), \(k) crossprod(cbind(Z, y)[fold == k, ]))
  sums <- reduce(parts, `+`)
  p <- ncol(Z)
  mean(map_dbl(seq_len(folds), \(k) {
    learn <- sums - parts[[k]]
    b <- solve(learn[1:p, 1:p], learn[1:p, p + 1])
    test <- parts[[k]]
    sqrt((test[p + 1, p + 1] - 2 * sum(b * test[1:p, p + 1]) + sum(b * (test[1:p, 1:p] %*% b))) / sum(fold == k))
  }))
}
in_country <- model.matrix(~ 0 + country, features)[, -1]
shapes <- map(union(top, c("left_right", "age", "education", "news_minutes", "income_decile", "eu_further")), \(name) {
  if (!is.numeric(features[[name]]) || n_distinct(features[[name]]) < 4) {
    return(NULL)
  }
  z <- as.numeric(scale(features[[name]]))
  tibble(
    feature = name,
    line = score(union(top, name)),
    curve = cv_extra(name, cbind(z^2, z^3)) - line,
    by_country = cv_extra(name, in_country * z) - line
  )
}) |>
  list_rbind() |>
  arrange(by_country)
write_csv(shapes, file.path(results, "selection-shapes.csv"))

show <- \(x) print(as.data.frame(mutate(x, across(where(is.double), \(v) round(v, 4)))), right = FALSE)
show(steps)
show(compared)
cat("RMSE change from a curve and from slopes by country (negative = better)\n")
show(shapes)
show(slice_head(unique_part, n = 20))
cat("Adding nothing on its own:", unique_part$feature[unique_part$rmse_lost <= 0], "\n")
cat("Alpha of the scales:\n")
print(round(map_dbl(scales, \(s) performance::cronbachs_alpha(drop_na(people[s]))), 2))
