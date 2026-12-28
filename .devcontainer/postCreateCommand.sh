#!/usr/bin/env bash
# Runs once after the container is created.
set -euo pipefail

# JavaScript (Astro)
pnpm install --frozen-lockfile

# Python (uv) for Quarto's Jupyter engine, plus Air and Ruff
curl -LsSf https://astral.sh/uv/install.sh | sh
"$HOME/.local/bin/uv" sync

# R packages (rig) for Quarto's knitr engine
curl -Ls https://github.com/r-lib/rig/releases/download/latest/rig-linux-latest.tar.gz | sudo tar xz -C /usr/local
rig proj sync
