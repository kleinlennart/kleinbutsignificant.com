---
paths:
  - "**/*.{qmd,Rmd,R}"
  - "_quarto.yml"
  - "rproj.toml"
  - ".Rprofile"
  - ".Renviron"
  - ".mcp.json"
---

# Quarto / computational posts

- Render locally (a running `pnpm dev` does it on every save, [src/integrations/quarto-render.mjs](../../src/integrations/quarto-render.mjs); otherwise `pnpm render <slug>`) and commit the `.md`, the `<slug>.markdown_strict_files/` and `_freeze/`. Vercel only runs `astro build` and has no R or Python.
- [_quarto.yml](../../_quarto.yml) is a plain project rendering `content/**/*.qmd` to `hugo-md` (Markdown + YAML; the name is historical), with `freeze: auto`. `commit-badge` is excluded because its code reads the removed v1 theme submodule.
- R packages: `rig` project mode (`rproj.toml`, `rproj.lock`; library in `.rvenv/`, gitignored). `rig proj add <pkg>` adds one (add an obvious package, such as countrycode, instead of working around it), `rig proj sync` installs from the lock. R finds the library through `.Renviron` and the committed shim in `.rvenvlib/`; `R --vanilla` skips it. `rig proj` is still experimental.
- R MCP server: [btw](https://posit-dev.github.io/btw/) (`.mcp.json`, server `r-btw`; `btw` is in rproj.toml's `dev` group). It gives agents R help pages, vignettes, package NEWS, CRAN search, installed-package info and data-frame summaries from the project library. To work against a live R session instead of the server's own, run `btw::btw_mcp_session()` in that session. The server leaves out btw's files/git/web tools on purpose: Claude Code has its own.
- Python: `uv` (`pyproject.toml`). Running `uv run quarto render` lets Quarto find the venv's Jupyter.

## Traps

- **Saving an included file renders nothing.** After changing a file that a post includes or sources (`_steps.html`, a helper `.R`, a `.tex`), save the `.qmd` too.
- **`:::` divs don't reach the `.md`.** `hugo-md` drops them and keeps what is inside. For a class, write `<figure>` or `<section>` tags with Markdown between them. `::: {.content-hidden}` works, and takes a section out of the post.
- **Table titles:** `tbl-cap-location` has no effect; `rehype-quarto-figures.mjs` puts the title on top. `title-delim: "."` goes in the post's own frontmatter: in `_quarto.yml`, "." is read as a path.
- **HTML tables made by a package** need a bare `<table>` and no empty `<th>`: the accessibility test fails on one. The hook `print_table` in the setup chunk of `regression-tables-r.qmd` does both; copy it.
- **European Social Survey:** its terms don't allow passing the data on. Files stay in `data/ess/` (gitignored); posts link to the ESS Data Portal and show only results. Rendering those posts needs the files.
