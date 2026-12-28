# For PDFs from Quarto: write 0.066, not \num{0.066}.
# format_tt() below would print the \num{} as text
options(modelsummary_format_numeric_latex = "plain")

# One style for every regression table in the project
reg_table <- function(
  models,
  labels,
  note,
  rows = NULL,
  digits = 3,
  ...
) {
  stars_note <-
    "* p < .05; ** p < .01; *** p < .001 (two-tailed)"
  # Below the coefficients, only rows named here appear
  extra_rows <- purrr::imap(rows, \(label, name) {
    list(raw = name, clean = label, fmt = NULL)
  })
  fit_rows <- list(
    list(raw = "nobs", clean = "N", fmt = scales::comma),
    list(raw = "r.squared", clean = "R²", fmt = 2)
  )

  modelsummary::modelsummary(
    models = models,
    coef_map = labels,
    estimate = "{estimate}{stars}",
    stars = c("*" = .05, "**" = .01, "***" = .001),
    notes = as.list(c(note, stars_note)),
    fmt = digits,
    gof_map = c(unname(extra_rows), fit_rows),
    escape = FALSE, # left to format_tt(): %, _, < and so on
    output = "tinytable",
    ...
  ) |>
    tinytable::format_tt(escape = TRUE)
}
