# TODOs

## Next

- [ ] Update info
- [ ] Add/replace picture
- [ ] Upgrade version
- regression tables post: finish or drop the hidden section; find a source for "which many universities have" (Overleaf)
- Research Stack Map: go through the picks (some are placeholders), write the missing reasons, decide where packages that fit several clusters go, take out DBI and here?, then remove `noindex` and add it to the sitemap
- improve accesibility
    - colour contrast (Lighthouse): footer `--color-faint` #a3a3a3 on white is 2.52:1 (AA needs 4.5:1)
    - add alt texts: 7 photos in `content/art/` still say "alt text"; the charts in the palette post and the badge screenshot have none

## Site

- fill about page?
- UN Summit video wall (art): write the text (role, what ran on the walls, who you worked with)
- pick colors I like
- pick fonts I like
- pick background material/vibe/color I like
- make it interesting
- better favicon
- improve SEO
- spell out CRAF’d on subsection, but not TOC or side
- layout shift of 0.21 on the ggplot2 slides post
- "Copy as Markdown" still shows raw citation keys (`[@key]`)

## Writing

- make my class Quartos into blog posts
- share images for the ggplot2 and palette posts
- merge similar tags
- post idea: checking a regression model before reporting it, with `performance::check_model()`
- post idea: which standard errors, and when (options in `docs/research/regression-tables.md`)
- regression tables in APA style: own post or follow-up (code in `docs/research/regression-tables.md`)
- `reg_table()`, details left open in the regression tables post:
    - APSA sets *Source:*, *Note:*, and *N* in italics; `reg_table()` does not
    - negative numbers have a hyphen, not a minus sign
    - the note is only as wide as the table, so with one model it can wrap in LaTeX
    - TinyTeX has no manuals for an agent to read: test how to add the one for tabularray

## Upkeep

- Vercel Deployment Checks: hold a release until CI is green (see `docs/research/vercel-tooling.md`)
- install Vale for the prose checks, e.g. with an APSA style; decide what stays in `pnpm lint:prose`, and replace "Own style linter instead of Vale" in `docs/DECISIONS.md`
- TypeScript 7, once `@astrojs/check` supports it
- drop the domutils override in `pnpm-workspace.yaml`, once svgo depends on css-select 7

## Maybe

- add friendly tracking?
    - option for later: Vercel Web Analytics: no third-party cookies, free up to 50,000 events/month (see `docs/research/vercel-tooling.md`)
- avoid third party tracking?
- pre-commit hook?
- lock emoji style?
- more path-scoped rules in `.claude/rules/`: `writing.md` (writing part of `docs/STYLE.md`, `docs/CITATION.md`), `design.md` (design system, check phone width and light/dark)
- transition to Quarto 2 once released in Jan 2027
- bring devcontainer up to date?
