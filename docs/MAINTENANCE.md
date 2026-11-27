# Maintenance log

One entry per maintenance run, newest first, written by the `repo-maintenance` skill (`.claude/skills/repo-maintenance/`). The next run compares versions and Lighthouse scores against the newest entry. The repo is public: entries hold only versions, counts, scores and short notes, never security alert details, local paths or draft titles.

## 2026-11-27

- **Upgraded:** astro 7.4.11 → 7.4.13, @astrojs/markdown-remark 7.3.8 → 7.3.10, @astrojs/mdx 8.1.5 → 8.1.6, @astrojs/sitemap 3.7.4 → 3.7.6, mdast-util-find-and-replace 3.0.4 → 3.0.5, oxlint 1.93.0 → 1.95.0; pnpm 11.25.0 → 11.29.0; Python: ruff 0.17.5 → 0.17.6 (+14 transitive); R: no changes; skills: none
- **Toolchain:** Node 24.13.0 → 26.13.1 (`.nvmrc`, `engines` 26.x, devcontainer), pnpm 11.29.0, Python 3.14.7, R 4.6.1 → 4.6.2, Quarto 1.11.9, uv 0.12.5 → 0.13.10, rig 0.11.1, air 0.13.0; R packages moved from rv to rig; btw MCP server added
- **Fixed:** 3 no-useless-escape lint warnings in `src/plugins/remark-obsidian.mjs` (new in oxlint 1.95); CLAUDE.md still described the pre-cutover Netlify/`v2` branch setup; added robots.txt, a default og:image (headshot; project covers on project pages), alt text on /writing/commit-badge/, heading order on /writing/codespaces-quarto/; removed `netlify.toml`; `dev:stop` task uses `astro dev/preview stop`
- **Security:** no open Dependabot alerts
- **Audit:** 0 errors after fixes (was: 1 missing alt); warnings: description length (7), title length (2), both kept as is
- **Lighthouse (mobile; perf/a11y/best/SEO):** / 100/95/100/100 · /projects/ 100/95/100/100 · /writing/codespaces-quarto/ 99/96/100/100
- **Ideas:** none
- **Open:** colour contrast (footer #a3a3a3, Shiki light theme on code background; design call, in docs/TODO.md); TypeScript 7 and pnpm 12 not taken
