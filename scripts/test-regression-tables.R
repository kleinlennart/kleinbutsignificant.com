# Does reg_table() (content/writing/regression-tables-r/reg_table.R) reach a LaTeX paper without edits?
#   Rscript scripts/test-regression-tables.R [--save]
# Runs the code of the post itself on ESS round 11 (data/ess/ESS11e04_3.sav, not in git), saves the
# table as .tex, and compiles the post's own LaTeX code with pdfLaTeX and LuaLaTeX in a temporary folder.
# --save also renews what the post shows: paper.pdf, paper.png, and tables/trust-education.tex.
post <- here::here("content/writing/regression-tables-r")
code <- tempfile(fileext = ".R")
invisible(knitr::purl(file.path(post, "regression-tables-r.qmd"), output = code, quiet = TRUE))
setwd(post) # as when Quarto renders it
suppressPackageStartupMessages({
  source(file.path(post, "reg_table.R"), encoding = "UTF-8") # purl() leaves out code from `file`
  source(code, encoding = "UTF-8")
})

# The LaTeX code of the post, by file name
qmd <- read_file(file.path(post, "regression-tables-r.qmd"))
latex <- \(name) str_match(qmd, str_glue('(?s)```\\{{\\.latex filename="{name}"\\}}\n(.*?)```'))[, 2]
preamble <- latex("main.tex")
stopifnot(!is.na(preamble), !is.na(latex("sections/03-results.tex")))

paper <- file.path(tempdir(), "paper")
walk(file.path(paper, c("tables", "sections")), \(dir) dir.create(dir, recursive = TRUE))
setwd(paper)
write_file(latex("sections/03-results.tex"), "sections/03-results.tex")
trust_table |>
  tinytable::theme_latex(environment_table = FALSE) |>
  tinytable::save_tt("tables/trust-education.tex")

compile <- function(engine, t1 = TRUE) {
  name <- paste(engine, if (t1) "t1" else "plain", sep = "-")
  packages <- if (t1) preamble else str_remove_all(preamble, ".*(fontenc|lmodern).*\n")
  body <- "\\begin{document}\n\\input{sections/03-results}\n\\end{document}"
  write_lines(c("\\documentclass{article}", packages, body), paste0(name, ".tex"))
  # Twice, so that \ref finds its number
  status <- map_int(1:2, \(run) system2(engine, c("-interaction=nonstopmode", "-halt-on-error", name), stdout = FALSE))
  text <- system2("pdftotext", c("-layout", paste0(name, ".pdf"), "-"), stdout = TRUE)
  tibble(
    name,
    compiles = all(status == 0),
    note_right = any(str_detect(text, fixed("p < .05"))),
    ref_right = any(str_detect(text, "\\(table 1, model 1\\)"))
  )
}
results <- bind_rows(
  compile("pdflatex"),
  compile("pdflatex", t1 = FALSE), # expected: "p < .05" prints wrong
  compile("lualatex", t1 = FALSE)
)
print(results)
stopifnot(results$compiles, results$ref_right, results$note_right == c(TRUE, FALSE, TRUE))
cat("PDFs:", paper, "\n")

# What the post shows: the .tex file, the PDF, and a picture of it
shown <- file.path(post, "tables/trust-education.tex")
if ("--save" %in% commandArgs(trailingOnly = TRUE)) {
  dir.create(dirname(shown), showWarnings = FALSE)
  file.copy("tables/trust-education.tex", shown, overwrite = TRUE)
  file.copy("pdflatex-t1.pdf", file.path(post, "paper.pdf"), overwrite = TRUE)
  crop <- c("-r", 250, "-x", 250, "-y", 310, "-W", 1625, "-H", 1190)
  system2("pdftoppm", c(crop, "-gray", "-png", "-singlefile", "pdflatex-t1.pdf", shQuote(file.path(post, "paper"))))
}
stopifnot(
  "The post shows an old table: run again with --save" = identical(
    read_file("tables/trust-education.tex"),
    read_file(shown)
  )
)
