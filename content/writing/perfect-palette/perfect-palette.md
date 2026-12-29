---
title: In Search of the Perfect Palette
date: '2023-08-04'
updated: '2026-12-29'
description: >-
  Color-blind-friendly charts in ggplot2 and matplotlib: the Okabe-Ito palette
  with its hex codes, and how to use it in R and Python.
shareImage: ./share.png
tags:
  - data science
  - R
  - dataviz
  - color
fig-height: 4.5
execute:
  enabled: true
---


Three types of palettes:

1.  discriminate

2.  qualitative

3.  smooth

### The {ggplot2} default colors

``` r
ggplot(mpg, aes(displ, hwy)) +
  geom_point(aes(color = class)) +
  geom_smooth()
```

<img src="perfect-palette.markdown_strict_files/figure-markdown_strict/plot-default-1.svg" data-fig-alt="Scatterplot of highway mileage by engine size, with a smooth line. The seven car classes are in the ggplot2 default colors: red, gold, two greens, blue, purple, and pink." />

-\> not color blindness friendly

### Quick switch to `Okabe-Ito`

<figure class="palette">

- <span class="swatch" style="background:#000000"></span> black `#000000`
- <span class="swatch" style="background:#E69F00"></span> orange `#E69F00`
- <span class="swatch" style="background:#56B4E9"></span> sky blue `#56B4E9`
- <span class="swatch" style="background:#009E73"></span> bluish green `#009E73`
- <span class="swatch" style="background:#F0E442"></span> yellow `#F0E442`
- <span class="swatch" style="background:#0072B2"></span> blue `#0072B2`
- <span class="swatch" style="background:#D55E00"></span> vermillion `#D55E00`
- <span class="swatch" style="background:#CC79A7"></span> reddish purple `#CC79A7`

</figure>

``` r
ggplot(mpg, aes(displ, hwy)) +
  geom_point(aes(color = class)) +
  geom_smooth() +
  scale_colour_manual(
    values = palette.colors(palette = "Okabe-Ito")
  )
```

<img src="perfect-palette.markdown_strict_files/figure-markdown_strict/plot-okabe-ito-1.svg" data-fig-alt="Scatterplot of highway mileage by engine size in Okabe-Ito colors: black, orange, sky blue, green, yellow, blue, and vermillion." />

The Nature standard in academic publishing. See @wong2011PointsView.

### The same in Python

``` python
import matplotlib.pyplot as plt

# Okabe-Ito as the default colour cycle
# (built into matplotlib 3.11+)
okabe_ito = plt.colormaps["okabe_ito"].colors
plt.rcParams["axes.prop_cycle"] = plt.cycler(
    color=okabe_ito,
)
```

``` python
import pandas as pd

mpg = pd.read_csv(
    "https://raw.githubusercontent.com/tidyverse/ggplot2/main/data-raw/mpg.csv"
)

for cls, d in mpg.groupby("class"):
    plt.scatter(d.displ, d.hwy, label=cls)
plt.legend()
plt.show()
```

<img src="perfect-palette.markdown_strict_files/figure-markdown_strict/plot-okabe-ito-python-1.svg" data-fig-alt="Scatterplot of highway mileage by engine size in Okabe-Ito colors, made in Python." />
