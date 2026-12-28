# TODOs

- fill about page?

- [ ] Update info
- [ ] Add/replace picture
- [ ] Upgrade version

- pick colors I like
- pick fonts I like
- pick background material/vibe/color I like
- make it interesting

- better favicon
- improve SEO
- add friendly tracking?
    - option for later: Vercel Web Analytics: no third-party cookies, free up to 50,000 events/month (see `docs/research/vercel-tooling.md`)
- avoid third party tracking?
- improve accesibility
    - colour contrast (Lighthouse): footer `--color-faint` #a3a3a3 on white is 2.52:1 (AA needs 4.5:1); Shiki light-theme comments on the #f5f5f3 code background ~4.2:1
    - add alt texts 

- Air formatter? precommit?

- spell out CRAF’d on subsection, but not TOC or side

- optimize all pages for LLM processing
- make my class Quartos into blog posts
- Research Stack Map: go through the picks (some are placeholders), then remove `noindex` and add it to the sitemap
- regression tables post: finish or drop the hidden section; find a source for "which many universities have" (Overleaf)
- post idea: checking a regression model before reporting it, with `performance::check_model()`
- post idea: which standard errors, and when (options in `docs/research/regression-tables.md`)
- regression tables in APA style: own post or follow-up (code in `docs/research/regression-tables.md`)

- maybe: more path-scoped rules in `.claude/rules/`: `writing.md` (writing part of `docs/STYLE.md`, `docs/CITATION.md`), `design.md` (design system, check phone width and light/dark)


The test render left one line in .gitignore. Quarto added **/*.quarto_ipynb the first time it rendered a Python post. Keep it; it ignores a temporary file.


- add bibliography and citations from Zotero -- which style?
- lock emoji style?


- possible to have Quarto hot reload with Astro page??