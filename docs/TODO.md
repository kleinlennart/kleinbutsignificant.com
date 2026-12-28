# TODOs

- [x] Migrate to `uv`
- [ ] Update info
- [ ] Add/replace picture
- [ ] Upgrade version

- [x] move v1 to branch for history (tag `v1`, branch `archive/v1`)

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
    - Markdown copies of posts, CV and about plus `llms.txt`, written during the build (no middleware)
- make my class Quartos into blog posts

- maybe: more path-scoped rules in `.claude/rules/`: `writing.md` (writing part of `docs/STYLE.md`, `docs/CITATION.md`), `design.md` (design system, check phone width and light/dark)


Plot alt text is lost. Quarto's Markdown output turns #| fig-alt into data-fig-alt, so plots end up without real alt text. Existing posts have the same problem. It's a pipeline fix I can do separately.
The test render left one line in .gitignore. Quarto added **/*.quarto_ipynb the first time it rendered a Python post. Keep it; it ignores a temporary file.


- add bibliography and citations from Zotero -- which style?
- lock emoji style?


- possible to have Quarto hot reload with Astro page??