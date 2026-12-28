---
title: "A ggplot2 chart, deconstructed layer by layer"
date: '2026-11-27'
# updated: 'YYYY-MM-DD'   # after a revision; `date` stays the publish date
description: How I would explain ggplot2 in 2026
tags: [R, ggplot2, dataviz]
---

This slide deck showcases how I would explain {ggplot2} today. Just take one chart and take it visually apart, line by line. 
Each `+` adds a layer, and the chart is those layers stacked: basically the central concept behind the _grammar of graphics_.

This example goes from a CSV file to a publication-ready figure.

<div class="wide">
<a class="deck" href="/writing/ggplot2-deconstructed/slides.html" data-title="Slides: a ggplot2 chart, deconstructed layer by layer">
<img src="/writing/ggplot2-deconstructed/slides-preview.webp" width="1920" height="1080" alt="Slide with ggplot2 code on the left and, on the right, the chart pulled apart into a stack of tilted cards, one per block of code." />
</a>
</div>

[Open the slides full screen](/writing/ggplot2-deconstructed/slides.html) (arrow keys or space to step through)

## What the deck shows

The data is only there to have something to plot.
European Social Survey: years of education and left-right self-placement for 39,514 respondents ([CSV](/writing/ggplot2-deconstructed/data/ess.csv)).

1. **Read** the file with [`read_csv()`](https://readr.tidyverse.org/reference/read_delim.html) and look at it with [`glimpse()`](https://pillar.r-lib.org/reference/glimpse.html).
2. **Clean** it: the survey codes missing answers as 77, 88, and 99, which [`mutate()`](https://dplyr.tidyverse.org/reference/mutate.html) and [`if_else()`](https://dplyr.tidyverse.org/reference/if_else.html) turn into `NA`. Then check the range.
3. **Model** left-right position on education with [`lm()`](https://rdrr.io/r/stats/lm.html), and read the coefficients and their confidence intervals with [`parameters::model_parameters()`](https://easystats.github.io/parameters/reference/model_parameters.html).
4. **Plot**, deconstructed. Each card is one block of code: the mapping sets up the axes, [`stat_summary()`](https://ggplot2.tidyverse.org/reference/stat_summary.html) adds the mean per year of education, [`geom_smooth()`](https://ggplot2.tidyverse.org/reference/geom_smooth.html) the regression line, [`scale_x_continuous()`](https://ggplot2.tidyverse.org/reference/scale_continuous.html) the tick labels, [`labs()`](https://ggplot2.tidyverse.org/reference/labs.html) the axis titles, and [`theme_minimal()`](https://ggplot2.tidyverse.org/reference/ggtheme.html) the grid. The lines of code and the card they draw light up together.
5. **Make it publication ready**, one change at a time, with the changed lines highlighted: grey dots so the data sits in the background, a 95% confidence interval on each mean, a black line for the result, only horizontal grid lines, and the full 0 to 10 scale with a baseline at 0. The last step is the one that matters most for reading the chart: on the whole scale, the drop of 0.7 points over 20 years of education looks as small as it is.
6. **Export** at the size it will be printed, as a PDF with the fonts embedded.

## Credit and how it's built

The animation follows the ggplot2-deconstructed style from Emil Hvitfeldt's [tidy-animations](https://github.com/EmilHvitfeldt/tidy-animations).

Here the cards are drawn in R. Each one is the same ggplot with every other part made transparent, so all cards share the exact same layout and line up when they're stacked. R saves them as transparent PNGs, reveal.js fragments step through the stages, and [anime.js](https://animejs.com/) does the motion. The deck is a Quarto file in the same folder as this post, rendered to one self-contained HTML file.
