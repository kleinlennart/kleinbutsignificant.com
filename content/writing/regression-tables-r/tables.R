library(modelsummary)
library(tinytable)
options(modelsummary_format_numeric_latex = "plain")

# One style for every regression table in the project
reg_table <- function(
  models,
  labels,
  note,
  apa = FALSE,
  ...
) {
  style <- if (apa) {
    list(
      statistic = c("conf.int", "p.value"),
      notes = note
    )
  } else {
    list(
      estimate = "{estimate}{stars}",
      stars = c("*" = .05, "**" = .01, "***" = .001),
      notes = list(
        note,
        "* p < .05; ** p < .01; *** p < .001 (two-tailed)"
      )
    )
  }
  shared <- list(
    models = models,
    coef_map = labels,
    fmt = fmt_decimal(digits = 2, pdigits = 3),
    gof_map = list(
      list(
        raw = "country",
        clean = "Country fixed effects",
        fmt = NULL
      ),
      list(raw = "nobs", clean = "N", fmt = scales::comma),
      list(raw = "r.squared", clean = "R²", fmt = 2)
    ),
    escape = FALSE, # format_tt() does it, for every format
    output = "tinytable"
  )
  do.call(modelsummary, c(shared, style, list(...))) |>
    format_tt(escape = TRUE)
}
