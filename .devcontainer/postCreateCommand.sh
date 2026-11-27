#!/usr/bin/env bash
# Runs once after the container is created.
set -euo pipefail

# JavaScript (Astro)
pnpm install --frozen-lockfile

# Python (uv) for Quarto's Jupyter engine
curl -LsSf https://astral.sh/uv/install.sh | sh
"$HOME/.local/bin/uv" sync

# Air, the R formatter
curl -LsSf https://github.com/posit-dev/air/releases/latest/download/air-installer.sh | sh

# R packages (rig) for Quarto's knitr engine
curl -Ls https://github.com/r-lib/rig/releases/download/latest/rig-linux-latest.tar.gz | sudo tar xz -C /usr/local
rig proj sync
