---
title: R packages I use
date: '2026-11-27'
description: >-
  The R packages I currently reach for, and why each one replaced what I used
  before.
tags:
  - R
  - tools
draft: true
---


<!--
Hints (delete this block):
- Render:    pnpm render r-packages-i-use   (or the "render post" task with this file open)
             then commit r-packages-i-use.md, r-packages-i-use.markdown_strict_files/ and _freeze/. Vercel never runs R.
- Packages:  `rig proj add <pkg>` (writes rproj.toml + rproj.lock and installs).
- Frontmatter lives HERE; the .md is overwritten on every render.
- Cite:      [@citekey], [@citekey, 12], [@a; @b] or @citekey (keys from Zotero via Better BibTeX).
             References are listed at the end, or where you put [^ref].
- Sidenote:  text[^1] … [^1]: The note.     Callout: > [!note] Title
- Figure:    #| fig-cap: "Caption"  inside a chunk.
-->
<!--
Claim: where I landed, and why. My current R defaults, each with a reason.
Reader: R users past the basics; skip what dplyr is, spend the words on the reasons.
Why now: "I always like to scavenge the web for better ways to do things", "quite a lot of time goes into that".
Format: Quarto + R, so snippets run and show their output. List by task;
  one entry = name, link, one line on why, then a short snippet where it helps.
Living: bump `updated` on each revision and add a changelog line. Re-render after edits.
Naming (tidyverse style guide 7.8): package names in plain lowercase, no code font, lowercase at sentence start;
  {glue} or "the glue package" when the name reads as a word, not both. Functions as `fn()`, linked on first mention.
Not generic: no tidyverse basics, no own packages.
TODO: "some other niche posit packages I like" (check notes), file each under its task.
TODO: `rig proj add easystats modelsummary` before filling their chunks.
Sibling: "Python packages I use", same structure, later.
-->

## Intro

- "would be cool to share what I consider current best practice and maybe why"
- opinionated and short; for complete lists, see the [CRAN Task Views](https://cran.r-project.org/web/views/)
- older list without reasons: [Tools I Use](../tools-i-use/) (2021)
- TODO: one line on the baseline (tidyverse assumed, not listed)

## Setup and tooling

- [rig](https://github.com/r-lib/rig): TODO why
- [Air](https://posit-dev.github.io/air/): TODO why
- [here](https://here.r-lib.org/): `here::here()` TODO why
- [btw](https://posit-dev.github.io/btw/): TODO why

``` sh
# TODO: rig / air commands worth showing
```

## Data import and wrangling

- [tidylog](https://github.com/elbersb/tidylog): TODO why
- TODO: picks beyond the tidyverse basics

## Modelling and stats

- [easystats](https://easystats.github.io/easystats/): "for a lot of stats work", TODO why

``` r
# TODO: one model, report() or check_model()
```

- [modelsummary](https://modelsummary.com/): regression tables, TODO why

<div id="tbl-modelsummary-example">

``` r
# TODO: two models side by side with modelsummary()
```

Table 1
</div>

- [gtsummary](https://www.danieldsjoberg.com/gtsummary/): TODO why
  - [gt](https://gt.rstudio.com/): TODO why

## Plots and colour

- TODO: picks
- colour: see [In Search of the Perfect Palette](../perfect-palette/)

## Reporting and package dev

- TODO: picks

## Changelog

- 2026-11: first version
