#!/usr/bin/env bash
# Routine maintenance: print tool versions and upgrade dependencies.
set -euo pipefail
cd "$(dirname "$0")/.."

## Running Node must be the pinned major (.nvmrc): pnpm only warns about a mismatch
pinned="$(cat .nvmrc)"
running="$(node --version)"
if [[ "${running#v}" != "$pinned"* ]]; then
  echo "Node $running is running, but .nvmrc pins $pinned. Run: nvm use (and nvm alias default $pinned)" >&2
  exit 1
fi

## Versions
node --version
pnpm --version
quarto --version
uv --version
uv run air --version
rig --version
R --version | head -1
pdflatex --version | head -1 || true # TinyTeX: on the owner's machine only

# These three lock only releases that are at least 7 days old (pnpm-workspace.yaml, pyproject.toml,
# rproj.toml).

## JavaScript (Astro)
pnpm outdated --include-github-actions || true
pnpm update

## Python (Jupyter engine for Quarto)
uv lock --upgrade
uv sync

## R (knitr engine for Quarto)
rig proj lock --upgrade
rig proj sync

## Reports: these never stop the run, so read their output
report() {
  echo "── $*"
  "$@" || echo "▲ $*: see above"
}
report pnpm doctor
report pnpm peers check
report pnpm dedupe --check
report pnpm audit
report uv pip check
report uv audit --locked
report rig proj status
report rig audit # CI and Dependabot don't cover R
report rig proj scan --check # R packages used in posts but missing from rproj.toml
report gh actions-lock --verify
report vercel doctor

## LaTeX (TinyTeX): updates from a 7-day-old TeX Live snapshot and moves the pin in .texlive-snapshot to that day.
## The test compiles the tables of the LaTeX post.
report node scripts/texlive.mjs --update
report Rscript scripts/test-regression-tables.R

## Sanity check
uv run quarto check # Quarto, Chrome, and a test render with R and with Python
pnpm check
pnpm lint
pnpm lint:prose
pnpm build
pnpm exec playwright install --only-shell chromium
pnpm test
