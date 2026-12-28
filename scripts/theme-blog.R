# The blog's chart style (rules: docs/STYLE.md, "Charts"). Posts load it in their setup chunk:
#   source("../../../scripts/theme-blog.R")
# It sets theme_blog() as the default theme and saves a dark copy of every SVG chart
# (timings-1.svg -> timings-1-dark.svg), which src/plugins/rehype-quarto-figures.mjs shows in dark mode.
# Numbers computed in the text (`r num(x)`) get the class "num" (src/styles/prose.css).

# Light and dark colours, the same as in src/styles/tokens.css.
blog_light <- c(
  paper = "#ffffff",
  ink = "#111111",
  muted = "#6b6b6b",
  grid = "#e2e2e2",
  line = "#c4c4c4"
)
blog_dark <- c(
  paper = "#0f0f0f",
  ink = "#ededed",
  muted = "#9a9a9a",
  grid = "#2a2a2a",
  line = "#555555"
)

# Okabe-Ito for groups, with the site's ink as black and without the yellow, which is too pale on white.
blog_colors <- c(
  ink = blog_light[["ink"]],
  orange = "#e69f00",
  skyblue = "#56b4e9",
  green = "#009e73",
  blue = "#0072b2",
  vermillion = "#d55e00",
  purple = "#cc79a7"
)

theme_blog <- function(base_size = 14) {
  font <- "Source Sans 3"
  if (!font %in% systemfonts::system_fonts()$family) {
    stop("Install the font Source Sans 3: https://fonts.google.com/specimen/Source+Sans+3")
  }
  muted <- ggplot2::element_text(color = blog_light[["muted"]])
  ggplot2::theme_minimal(
    base_size = base_size,
    base_family = font,
    ink = blog_light[["ink"]],
    paper = blog_light[["paper"]]
  ) +
    ggplot2::theme(
      legend.position = "none", # name the lines directly
      panel.grid.major.x = ggplot2::element_blank(),
      panel.grid.major.y = ggplot2::element_line(color = blog_light[["grid"]], linewidth = 0.4),
      panel.grid.minor = ggplot2::element_blank(),
      plot.background = ggplot2::element_rect(fill = blog_light[["paper"]], color = NA),
      plot.title = ggplot2::element_text(face = "bold", size = ggplot2::rel(1.1)),
      plot.title.position = "plot",
      plot.margin = ggplot2::margin(0, 0, 0, 0), # flush with the text
      plot.subtitle = muted,
      axis.title = muted,
      axis.text = muted,
      palette.colour.discrete = unname(blog_colors),
      palette.fill.discrete = unname(blog_colors)
    )
}

# Colours not listed in blog_light, such as orange, stay the same in the dark copy.
save_dark_copy <- function(path) {
  if (tools::file_ext(path) != "svg") {
    return(path)
  }
  # The SVG device writes #111111 as rgb(6.666667%, 6.666667%, 6.666667%).
  as_svg <- function(color) {
    percent <- sub("\\.?0+$", "", sprintf("%.6f", grDevices::col2rgb(color)[, 1] / 255 * 100))
    sprintf("rgb(%s)", paste0(percent, "%", collapse = ", "))
  }
  svg <- readLines(path)
  for (name in names(blog_light)) {
    svg <- gsub(as_svg(blog_light[[name]]), as_svg(blog_dark[[name]]), svg, fixed = TRUE)
  }
  writeLines(svg, sub("\\.svg$", "-dark.svg", path))
  path
}

ggplot2::theme_set(theme_blog())
knitr::opts_chunk$set(fig.width = 5.5, fig.height = 3.7, fig.process = save_dark_copy)

# Only plain numbers and percentages, not versions such as 1.2.2.
default_inline <- knitr::knit_hooks$get("inline")
knitr::knit_hooks$set(
  inline = \(x) {
    text <- default_inline(x)
    is_number <- length(text) == 1 && grepl("^-?[0-9,]*[.]?[0-9]+%?$", text)
    if (is_number) sprintf('<span class="num">%s</span>', text) else text
  }
)
