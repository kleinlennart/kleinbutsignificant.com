# Does reg_table() (content/writing/regression-tables-r/tables.R) reach a LaTeX paper without edits?
#   Rscript scripts/test-regression-tables.R
# Fits the post's three models on ESS round 11 (data/ess/ESS11e04_3.sav, not in git), saves both table
# styles as .tex, and compiles a small paper with pdfLaTeX and LuaLaTeX in a temporary folder.
suppressPackageStartupMessages(library(tidyverse))
source(here::here("content/writing/regression-tables-r/tables.R"))

ess <- haven::read_sav(
  here::here("data/ess/ESS11e04_3.sav"),
  col_select = c(cntry, trstplt, eduyrs, agea, gndr, polintr)
) |>
  haven::zap_labels() |>
  transmute(
    cntry,
    trust = trstplt,
    education = eduyrs,
    age = agea / 10,
    woman = as.numeric(gndr == 2),
    interest = 4 - polintr
  ) |>
  drop_na()

simple <- lm(trust ~ education, data = ess)
models <- list(
  "(1)" = simple,
  "(2)" = update(simple, . ~ . + cntry),
  "(3)" = update(simple, . ~ . + age + woman + interest + cntry)
)
country_row <- \(model) {
  terms <- attr(terms(model), "term.labels")
  tibble(country = if_else("cntry" %in% terms, "Yes", "No"))
}
make <- \(...) {
  reg_table(
    models,
    labels = c(
      education = "Education (years)",
      age = "Age (decades)",
      woman = "Woman",
      interest = "Political interest (0-3)"
    ),
    vcov = ~cntry,
    gof_function = country_row,
    ...
  ) |>
    theme_latex(environment_table = FALSE)
}

paper <- file.path(tempdir(), "paper")
dir.create(file.path(paper, "tables"), recursive = TRUE)
setwd(paper)
save_tt(make(note = "Note: OLS. Standard errors clustered by country."), "tables/apsa.tex")
save_tt(make(note = "Note: OLS. 95% CI in brackets, p in parentheses.", apa = TRUE), "tables/apa.tex")

compile <- function(engine, encoding) {
  name <- paste(engine, if (encoding == "") "plain" else "t1", sep = "-")
  writeLines(
    c(
      "\\documentclass{article}",
      encoding,
      "\\usepackage{tabularray}",
      "\\UseTblrLibrary{siunitx}",
      "\\begin{document}",
      "\\begin{table}\\centering\\caption{APSA}\\input{tables/apsa}\\end{table}",
      "\\begin{table}\\centering\\caption{APA}\\input{tables/apa}\\end{table}",
      "\\end{document}"
    ),
    paste0(name, ".tex")
  )
  status <- system2(engine, c("-interaction=nonstopmode", "-halt-on-error", name), stdout = FALSE)
  text <- if (status == 0) system2("pdftotext", c("-layout", paste0(name, ".pdf"), "-"), stdout = TRUE)
  tibble(name, compiles = status == 0, note_right = any(str_detect(text, fixed("p < .05"))))
}
results <- bind_rows(
  compile("pdflatex", "\\usepackage[T1]{fontenc}"),
  compile("pdflatex", ""), # expected: "p < .05" prints wrong
  compile("lualatex", "")
)
print(results)
stopifnot(all(results$compiles), results$note_right == c(TRUE, FALSE, TRUE))
cat("PDFs:", paper, "\n")
