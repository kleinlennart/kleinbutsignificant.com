// Everything on /research-stack/. Work in progress: not all picks are final.
// A hex shows its sticker once src/assets/hex/<name>.webp exists, else its name.
import type { ImageMetadata } from 'astro';
import packages from './r-packages.json';

export type Status = 'use' | 'trying' | 'replaced';

export interface Pick {
  name: string;
  /** Only for tools that aren't R packages; those are in src/r-packages.json. */
  href?: string;
  /** What it is for, in a few words. */
  job: string;
  status?: Status; // default: use
  /** The reason for this pick, in the owner's words. */
  why?: string;
  replacedBy?: string;
  /** Listed on one side only; the page makes it mutual. */
  goesWith?: string[];
}

const files = import.meta.glob<ImageMetadata>('./assets/hex/*.webp', {
  eager: true,
  import: 'default',
});
export const sticker = (name: string): ImageMetadata | undefined =>
  files[`./assets/hex/${name.toLowerCase()}.webp`];

/** Website of a pick. */
export function website({ name, href }: Pick): string {
  const url = href ?? (packages as Record<string, string>)[name];
  if (!url) throw new Error(`${name} has no website: add it to src/r-packages.json`);
  return url;
}

export interface Cluster {
  title: string;
  /** Slug of the post about this cluster. The map links to it, and it shows the cluster's hexes. */
  post?: string;
  /** The few main hexes under the post's title, from any cluster; default: the cluster's own picks. */
  postHexes?: string[];
  picks: Pick[];
}

/** Colour of a cluster's hexes without a sticker: around the colour wheel, from Import's blue. */
export const hue = (cluster: Cluster) =>
  Math.round(250 + (CLUSTERS.indexOf(cluster) * 360) / CLUSTERS.length) % 360;

export const CLUSTERS: Cluster[] = [
  {
    title: 'Import',
    post: 'import-data-r',
    picks: [
      {
        name: 'readr',
        job: 'CSV and other text files',
        goesWith: ['tidyverse'],
      },
      {
        name: 'haven',
        job: 'SPSS, Stata and SAS files',
        goesWith: ['tidyverse', 'survey'],
      },
      {
        name: 'readxl',
        job: 'Excel files',
        goesWith: ['tidyverse'],
      },
      {
        name: 'googlesheets4',
        job: 'Google Sheets',
        goesWith: ['tidyverse'],
      },
      {
        name: 'nanoparquet',
        job: 'Parquet files',
        goesWith: ['tidyverse'],
      },
    ],
  },
  {
    title: 'Large data',
    post: 'duckdb-for-social-science',
    postHexes: ['duckdb', 'duckplyr', 'dbplyr', 'dplyr'], // as on its share image
    picks: [
      {
        name: 'duckdb',
        job: 'a fast database inside R',
        goesWith: ['nanoparquet'],
      },
      {
        name: 'dbplyr',
        job: 'dplyr code on a database',
        goesWith: ['duckdb', 'dplyr'],
      },
      {
        name: 'duckplyr',
        job: 'dplyr, run by DuckDB',
        status: 'trying',
        goesWith: ['dplyr'],
      },
      {
        name: 'DBI',
        job: 'connect to a database, send SQL',
        goesWith: ['duckdb', 'dbplyr'],
      },
    ],
  },
  {
    title: 'Scraping',
    picks: [
      {
        name: 'httr2',
        job: 'data from web APIs',
        goesWith: ['tidyverse'],
      },
      {
        name: 'jsonlite',
        job: 'JSON files and API responses',
        goesWith: ['httr2', 'tidyverse'],
      },
    ],
  },
  {
    // Packages that belong to several clusters.
    title: 'Everywhere',
    picks: [
      { name: 'tidyverse', job: 'clean, reshape, plot' },
      {
        name: 'dplyr',
        job: 'filter, join and summarise tables',
        goesWith: ['tidyverse'],
      },
      { name: 'here', job: 'file paths that work on every computer' },
      {
        name: 'easystats',
        job: 'model summaries and checks',
        goesWith: ['performance'],
      },
      {
        name: 'marginaleffects',
        job: 'predictions, comparisons and slopes from models',
        goesWith: ['tidyverse'],
      },
      {
        name: 'margins',
        job: 'average marginal effects',
        status: 'replaced',
        replacedBy: 'marginaleffects',
      },
    ],
  },
  {
    title: 'Surveys',
    picks: [
      {
        name: 'survey',
        job: 'weights and complex designs',
        goesWith: ['marginaleffects'],
      },
      {
        name: 'srvyr',
        job: 'survey, with dplyr verbs',
        goesWith: ['survey', 'tidyverse'],
      },
    ],
  },
  {
    title: 'Country data',
    picks: [
      {
        name: 'countrycode',
        job: 'match country names and codes',
        goesWith: ['WDI', 'tidyverse', 'sf'],
      },
      {
        name: 'WDI',
        job: 'World Bank indicators',
        goesWith: ['tidyverse'],
      },
    ],
  },
  {
    title: 'Categorical outcomes',
    picks: [
      {
        name: 'MASS',
        job: 'ordered logit, with polr()',
        goesWith: ['marginaleffects', 'modelsummary'],
      },
      {
        name: 'nnet',
        job: 'multinomial logit, with multinom()',
        goesWith: ['marginaleffects', 'modelsummary'],
      },
      {
        name: 'ordinal',
        job: 'ordered models, also multilevel',
        status: 'trying',
        goesWith: ['marginaleffects', 'modelsummary'],
      },
    ],
  },
  {
    title: 'Multilevel',
    picks: [
      {
        name: 'lme4',
        job: 'mixed models',
        goesWith: ['marginaleffects', 'modelsummary', 'performance'],
      },
      {
        name: 'brms',
        job: 'Bayesian multilevel models, with Stan',
        status: 'trying',
        goesWith: ['marginaleffects', 'modelsummary', 'mice'],
      },
    ],
  },
  {
    title: 'Causal designs',
    picks: [
      {
        name: 'rdrobust',
        job: 'regression discontinuity',
        status: 'trying',
        goesWith: ['tidyverse'],
      },
      {
        name: 'did',
        job: 'difference-in-differences, staggered timing',
        status: 'trying',
        goesWith: ['tidyverse'],
      },
    ],
  },
  {
    title: 'Panel and time',
    picks: [
      {
        name: 'fixest',
        job: 'fixed effects, clustered errors',
        goesWith: ['marginaleffects', 'modelsummary'],
      },
      {
        name: 'tsibble',
        job: 'tidy time series',
        status: 'trying',
        goesWith: ['tidyverse'],
      },
    ],
  },
  {
    title: 'Missing data, outliers',
    picks: [
      {
        name: 'naniar',
        job: 'see and count what is missing',
        goesWith: ['tidyverse', 'mice'],
      },
      {
        name: 'mice',
        job: 'multiple imputation',
        status: 'trying',
        goesWith: ['marginaleffects'],
      },
      {
        name: 'performance',
        job: 'model checks, with check_outliers()',
      },
    ],
  },
  {
    title: 'Maps',
    picks: [
      {
        name: 'sf',
        job: 'borders, points and other shapes',
        goesWith: ['tidyverse'],
      },
      {
        name: 'tidyterra',
        job: 'raster maps in ggplot2',
        goesWith: ['tidyverse', 'sf'],
      },
    ],
  },
  {
    title: 'Report',
    post: 'regression-tables-r',
    postHexes: ['papertable', 'fixest', 'modelsummary', 'tinytable', 'LaTeX', 'Quarto'],
    picks: [
      {
        name: 'modelsummary',
        job: 'regression tables',
        goesWith: ['tinytable', 'Quarto'],
      },
      {
        name: 'papertable',
        job: 'regression tables',
        goesWith: ['modelsummary', 'tinytable', 'LaTeX', 'Quarto'],
      },
      {
        name: 'tinytable',
        job: 'all other tables',
        goesWith: ['Quarto'],
      },
      { name: 'Quarto', href: 'https://quarto.org', job: 'papers, slides and websites' },
      { name: 'LaTeX', href: 'https://www.latex-project.org', job: 'typeset papers' },
      {
        name: 'stargazer',
        job: 'regression tables',
        status: 'replaced',
        replacedBy: 'modelsummary',
      },
    ],
  },
];
