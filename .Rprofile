# Project R profile. The package library is managed by rig (rproj.toml, rproj.lock);
# rig activates it through .Renviron, so nothing is needed here.

# Python chunks in R posts (knitr + reticulate) use the project's uv environment (pyproject.toml),
# so packages added with `uv add` are available there too. This overrides Quarto, which points
# RETICULATE_PYTHON at the base interpreter (no project packages). R starts in the project root.
# Keep the venv path as is: bin/python is a symlink to the base interpreter, and resolving it
# (normalizePath) would lose the venv and its packages.
local({
  venv <- Sys.getenv("VIRTUAL_ENV") # set by `uv run`
  if (!nzchar(venv) && dir.exists(".venv")) venv <- file.path(getwd(), ".venv")
  py <- file.path(venv, "bin", "python")
  if (nzchar(venv) && file.exists(py)) Sys.setenv(RETICULATE_PYTHON = py)
})

if (file.exists("~/.Rprofile")) {
  base::sys.source("~/.Rprofile", envir = environment())
}
