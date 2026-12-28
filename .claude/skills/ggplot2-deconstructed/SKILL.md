---
name: ggplot2-deconstructed
description: Build a "code-deconstructed" ggplot2 animation slide for a deck on this site - ggplot2 code on the left, the plot lays down in 3D, splits into one stacked semi-transparent card per block of code, walks up the code highlighting each block and its card, then stacks and flattens again. Use when the owner gives a ggplot2 snippet (or a slide deck with one) and wants this treatment, wants to animate how a ggplot is built layer by layer, or wants another post like /writing/ggplot2-deconstructed/. Reference implementation in content/writing/ggplot2-deconstructed/ (slides.qmd + slides-anim.html). Only for this repo (kleinbutsignificant.com).
---

# ggplot2, deconstructed: one card per block of code

A reveal.js slide: the ggplot2 listing on the left, the plot on the right. On each step the plot lays down in 3D, fans out into one card per block of code, then walks up the stack: the focused card turns head-on while the others part, and its lines in the listing light up. At the end the cards stack and flatten back into one plot. The style comes from Emil Hvitfeldt's ggplot2-deconstructed.

**Reference:** `content/writing/ggplot2-deconstructed/`. Copy and adapt these files, don't start from scratch:
- `slides.qmd`: the deck (slide 4 is the animation, slide 5 a cross-fade through "publication ready" steps)
- `slides-anim.html`: CSS and JS for both, included with `include-after-body`
- the shared theme `src/styles/slides/theme.scss`

Slide decks in this repo live in a writing post folder as `slides.qmd`, render to a single self-contained `slides.html` (`embed-resources: true`), and are embedded in the post (see the `a.deck` in the post's `.wide` div: it shows the still `slides-preview.webp` and loads the deck on click; retake the still, 1920×1080, when the deck's look changes). Write the R code in tidyverse style (`read_csv()`, `mutate()`, `|>`), since readers copy it.

## 1. Decide the cards (confirm with the owner first)

Split the snippet into one card per block of code, in code order (index 0 = bottom of the stack). Each card owns what its block draws:

| Block | Card shows |
|---|---|
| `data \|> ggplot(aes(...))` | the axis frame: y tick labels (the mapping sets up the axes) |
| each `geom_*()` / `stat_*()` | that layer's marks |
| `scale_*()` | what it changes, e.g. the x tick labels |
| `labs()` | the axis titles (and plot title, legend title) |
| `theme_*()` | grid lines and background |

Write the list out (block → card) and get the owner's OK before coding.

## 2. Draw the cards in R, not by hand

Every card is the **same ggplot** with all other parts drawn `"transparent"`, so every card keeps the full layout and the cards line up exactly. In `slides.qmd` this is `card_plot(on)`: a helper `col(part, colour)` returns the colour if `part %in% on`, otherwise `"transparent"`, and it's used for every mark, text and grid element. Set `plot.background` to transparent too (ggplot2 4 gives `theme_minimal()` a white one).

- Render each card with `ragg::agg_png(..., background = "transparent")` and turn it into a data URI with `knitr::image_uri()`. Hand the list to the page with a `#| output: asis` chunk that writes `<script>window.OL_CARDS = {names, images}</script>`.
- Register the slide font with `systemfonts::register_font()` from `src/styles/slides/fonts/` (Source Sans 3 TTF) and use it as `base_family`, so the plot matches the slides.
- Check that the animation shows the real model: compare the slope of `ggplot_build()`'s smooth layer with `coef(model)` and `stopifnot()` it.

## 3. The 3D mechanics (keep these; they took iteration)

1. **Lay down = `rotateX(56deg) rotateZ(20deg)`** on each card.
2. **Perspective per card, not shared.** Put `perspective` on each `.ol-plane`, not on the stage. One shared perspective has one vanishing point, so cards far from it skew and their edges drift apart.
3. **Tilt the inner `.ol-tilt`, move the outer `.ol-plane`.** The fan-out is a screen-space `translateY` on the outer div, so cards move straight up and down and stay centred: `translateY = ((N − 1) / 2 − i) · SPREAD`.
4. **Cards are paper:** a `.ol-card` backing in `rgba(255,255,255,0.62)` with a faint border and shadow, invisible until the fan-out.
5. **Z-order:** raise a card at once, but lower it only after the move ends, so a card never pops under another mid-move. The theme card (grid lines) sits at the bottom while the cards are stacked.

## 4. Steps: one fragment per stage, `render()` is idempotent

The stage is the number of visible `.ol-frag` fragments (empty spans after the slide). `target(i, stage)` returns the full state of card i for that stage, so going forward, back, or jumping straight to the slide all end in the same picture. With N cards there are N + 4 fragments:

0. the flat plot next to the code
1. lay down
2. fan out into cards (names appear)
3. … N + 2: focus card k = stage − 3: it turns head-on and grows slightly, the others slide away (`± PART`) and fade, its lines in the listing get the yellow marker. Highlight the code, never dim it.
N + 3. stack again (still tilted)
N + 4. flatten

`LINES` in `slides-anim.html` maps each card to its 1-based lines in the listing. Update it whenever the listing changes. A wrong mapping fails silently: the wrong lines light up.

Captions: one `.ol-cap` per stage (`data-stage`), shown by `highlight()`. One sentence per card, saying what that block of code adds.

## 5. Render and check

```sh
uv run quarto render content/writing/<slug>/slides.qmd
```

- The deck's own `format: revealjs` overrides the project's `hugo-md`, so only `slides.html` is written. Name the include file anything but `slides.html`, or the render deletes it.
- Look at it: `pnpm shot <scratchpad>/s.png "http://localhost:4321/writing/<slug>/slides.html#/<0-based slide>"`. The URL doesn't step through fragments, so to check the images themselves, decode them from `window.OL_CARDS` / `window.PUB_IMAGES` in the HTML.
- Run `roast-my-chart` on the final plot before the deck is shared.
- Commit `slides.qmd`, `slides-anim.html`, `slides.html` and `_freeze/content/writing/<slug>/`.
