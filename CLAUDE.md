# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Personal site kleinbutsignificant.com, v2: a hand-built **Astro 7** static site (landing page, project portfolio, writing, CV, art). Hosted on **Vercel**. v1 (Hugo + PaperMod + blogdown) is preserved as tag `v1` and branch `archive/v1`; v2 was developed on branch `v2` and is merged into `master`.

The owner makes the design decisions. Don't change visual design, crops, colours or copy beyond what was asked; propose changes instead. Open design questions and feedback live in `notes/`.

## Commands

```sh
pnpm dev           # http://localhost:4321; drafts are visible in dev only
pnpm dev:public    # same port, drafts hidden like production (DRAFTS=hide); only one dev server runs at a time
pnpm build         # static build into dist/ (drafts excluded)
pnpm check         # astro check (TypeScript + content schemas)
pnpm test          # browser checks on dist/ (Playwright, tests/); run `pnpm build` first
pnpm lint          # oxlint (also lints .astro frontmatter and scripts)
pnpm format        # Prettier on code; content/, notes/ and *.md are skipped (.prettierignore)
air format .       # R scripts (air.toml)
pnpm format:qmd    # code chunks in .qmd/.Rmd: {r} via Air, {python} via Ruff; prose untouched (--check to list)
uv run ruff format .   # Python scripts ([tool.ruff] in pyproject.toml)
pnpm new           # new post from templates/ (md | r | python | mdx), draft, opens in VS Code
pnpm render <slug> # render one computational post (= uv run quarto render content/writing/<slug>/<slug>.qmd)
pnpm watch <slug>  # re-render it on every save (quarto preview --no-serve); with pnpm dev the page updates live
pnpm cover <slug>  # render a made project cover: scripts/covers/<slug>.html → content/projects/images/<slug>.png (style: docs/STYLE.md)
pnpm shot <slug> <url>  # screenshot a live site as a project cover: 2880×1800 JPG → content/projects/images/<slug>.jpg
pnpm maintain      # scripts/maintain.sh: versions + dependency upgrades (pnpm, uv, rig) + check/lint/build; the repo-maintenance skill drives it. Needs the Node from .nvmrc
```

## Dev server (agents: read this before starting one)

- **Find the running server first.** `pnpm astro dev status` (or read `.astro/dev.json`: url, port, pid). The owner usually has one running on http://localhost:4321; use it.
- **Which mode:** `grep drafts .astro/dev.log` → `drafts visible (pnpm dev)` or `drafts hidden (pnpm dev:public)`. The log also holds request lines and errors, including for servers started in a normal terminal.
- **None running and you need one:** `pnpm dev --background` (or `pnpm dev:public --background`). It then shows in `astro dev status`, `pnpm astro dev logs` works, and the owner can see it. Stop it with `pnpm astro dev stop` when done.
- **Never** start a second server (`--ignore-lock`, other ports) and never `pkill` broadly; stop only a server you started. Port 4321 is fixed (`strictPort`).
- For a production check without touching the dev server: `pnpm build` and inspect `dist/`.

## Content (`content/` is also an Obsidian vault)

- `writing/<slug>/<slug>.md`: one folder per post. The folder name is the URL slug (`/writing/<slug>/`) and the note's file name, so Obsidian `[[wikilinks]]` resolve. Computational posts keep `<slug>.qmd` (or `.Rmd`) next to the rendered `<slug>.md` and `<slug>.markdown_strict_files/` (figures). Optional flags, both default `false`: `draft: true` (dev only) and `archive: true` (listed under Writing → Archive). For computational posts, set frontmatter in the `.qmd`/`.Rmd` too, or the next render overwrites it. To go from an idea to an outlined draft (brainstorm rounds, then `pnpm new`), use the `repo-new-post` skill.
- `projects/*.md` (files starting with `_` are templates and are not published; add or edit entries with the `repo-add-project` skill), `art/*.md` + `art/images/`, `pages/*.md` (single pages; `pages/home.md` feeds the landing page, including the `portrait` headshot), and `attachments/` (Obsidian's paste target).
- Schemas are in [src/content.config.ts](src/content.config.ts) and use Zod from `astro/zod`. Unknown frontmatter keys are stripped rather than rejected.
- `.qmd`/`.Rmd` are never loaded by Astro. Only `.md`/`.mdx` are.

## Markdown pipeline

[astro.config.mjs](astro.config.mjs) uses the `unified()` processor from `@astrojs/markdown-remark`. Astro 7 defaults to the native Sätteri processor, which can't run remark/rehype plugins. Custom plugins live in `src/plugins/`:
- `remark-obsidian.mjs`: `[[note]]`, `[[note|label]]` and `![[image.png]]`, resolved by file name across `content/`. Its `urlFor()` must match the routes in `src/pages/`.
- `rehype-sidenotes.mjs`: GFM footnotes become Tufte-style margin notes on wide screens, with plain footnotes on mobile. This is CSS-only, in `src/styles/prose.css`.
- `rehype-callouts` (Obsidian theme) handles `> [!note]` callouts.
- `rehype-citation` formats Pandoc citations (`[@key]`, `[@key, 12]`, `@key`) for every post type, APSA style (`csl/apsa.csl`), from `content/references.json`. Better BibTeX in Zotero auto-exports that file (Better CSL JSON, "keep updated") from one collection. Quarto runs with `citeproc: false`, so `.qmd` posts keep `[@key]` in their `.md` and get the same formatting at build. The reference list goes at the end, or at `[^ref]`; unknown keys stay visible as `[@key]`.

[src/integrations/content-assets.mjs](src/integrations/content-assets.mjs) serves every non-source file in a post folder at the post URL, in dev and in build. Raw HTML from Quarto (`<img src="slug.markdown_strict_files/...">`, htmlwidget libs) and embedded standalone HTML therefore work with relative paths. Markdown-syntax images are additionally optimised by Astro.

## Quarto / computational posts

- Render locally (`pnpm render <slug>`) and commit the `.md`, the `<slug>.markdown_strict_files/` and `_freeze/`. Vercel only runs `astro build` and has no R or Python.
- [_quarto.yml](_quarto.yml) is a plain project rendering `content/**/*.qmd` to `hugo-md` (Markdown + YAML; the name is historical), with `freeze: auto`. `commit-badge` is excluded because its code reads the removed v1 theme submodule.
- R packages: `rig` project mode (`rproj.toml`, `rproj.lock`; library in `.rvenv/`, gitignored). `rig proj add <pkg>` adds one, `rig proj sync` installs from the lock. R finds the library through `.Renviron` and the committed shim in `.rvenvlib/`; `R --vanilla` skips it. `rig proj` is still experimental.
- R MCP server: [btw](https://posit-dev.github.io/btw/) (`.mcp.json`, server `r-btw`; `btw` is in rproj.toml's `dev` group). It gives agents R help pages, vignettes, package NEWS, CRAN search, installed-package info and data-frame summaries from the project library. To work against a live R session instead of the server's own, run `btw::btw_mcp_session()` in that session. The server leaves out btw's files/git/web tools on purpose: Claude Code has its own.
- Python: `uv` (`pyproject.toml`). Running `uv run quarto render` lets Quarto find the venv's Jupyter.

## Design system

Tokens are in [src/styles/tokens.css](src/styles/tokens.css). The palette is currently black and white: `--color-accent` aliases `--color-fg`, ready for a colour later. Type is Source Sans 3 (UI) and Source Serif 4 (body), self-hosted via `@fontsource-variable`. Light and dark follow `prefers-color-scheme`. [src/pages/writing/style-guide](content/writing/style-guide/style-guide.md) is a draft post showing every styled element; use it to check visual changes.

## Dependencies and CI

- Change versions with `pnpm`, `uv`, `rig proj` and `gh actions-lock`, never by editing manifests or lockfiles. All of them skip releases younger than 7 days, except `gh actions-lock`, which has no such setting: check the release date.
- Commits and pull request titles follow [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/): `<type>(<optional scope>): <description>`, e.g. `feat(writing): add ggplot2 slides`, `build(deps): upgrade astro to 7.5.2`.
- Keep commit and pull request text terse: what changed, and the reason only where the diff doesn't show it.
- Upgrades go through a pull request; writing and small edits can go straight to `master`. [.github/workflows/ci.yml](.github/workflows/ci.yml) runs on both: check, lint, format check, build, site audit, browser tests, and the `uv` lockfile. A high or critical npm advisory fails it. After changing a `uses:`, run `gh actions-lock`.

## Redirects and deploy

- v1 `/post/*` URLs redirect to `/writing/*` (`redirects` in the Astro config). Slugs that changed are mapped explicitly.
- The domain is on Vercel, which serves `master`.
