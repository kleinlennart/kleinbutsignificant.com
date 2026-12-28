---
title: Predicting Trust in Politicians
date: '2026-12-28'
description: >-
  An exploratory analysis of the European Social Survey, from choosing
  predictors to testing the model on people and countries it has never seen
tags:
  - R
  - regression
  - surveys
  - data science
  - political science
draft: true
showToc: true
---





<!--
What: exploratory analysis as a think tank would do it. Explains every decision and its alternatives.
Builds on: ../regression-tables-r/ (same survey, same outcome).
Scripts: scripts/predicting-political-trust-europe/01-prepare.R, 02-explore.R, 03-select.R. They save
summaries to results/, and this file only loads those.

Decided
- Outcome: trust in politicians, 0 to 10, as a number. Tuned on RMSE; also MAE, R2, and AIC/BIC where they exist.
- Candidates: only questions asked in rounds 9 and 11. Test people set aside before any correlation.
- The six other trust questions are a leak. Shown once, not used.
- Models: average, linear, multilevel, lasso, boosting. The linear or multilevel one is explained,
  boosting is the benchmark.
- Tests: training data, new people, left-out countries, round 9. Round 10 is kept for later. It was used
  once in a quick check while planning: say so in the post.
- Packages: tidymodels (split, impute, tune), easystats (check, explain), marginaleffects (effects).
- Slow scripts print the expected time first and ask above 5 minutes.

Open
- CHECKPOINT 1: which predictors
- CHECKPOINT 2: missing answers (drop people, drop variables, impute, "don't know" as a category)
- CHECKPOINT 3: final model
- CHECKPOINT 4: test, then a review for leaks
-->

## The question

- how well can answers in a survey predict trust in politicians, and what does a good score mean?
- TODO: one sentence on why this matters for a policy reader

## Set the test people aside first

- 20% of the people are put away before looking at any correlation
- choosing predictors with their answers would make the final score look too good
- every country has the same share in both parts

## Explore

- the strongest candidate is trust in parties, with a correlation of <span class="num">0.87</span>. It asks almost the same question
- all candidates and the six other trust questions: R² <span class="num">0.80</span>. Without the six: <span class="num">0.53</span>
- background alone, such as age, education, and gender, plus the country: <span class="num">0.16</span>
- TODO: figure with the strongest candidates

## Build better predictors

- similar questions become one scale
- a straight line is enough for almost all of them
- TODO: left to right matters in opposite ways, depending on the country

## Missing answers

- TODO: after checkpoint 2

## Models

- TODO: after checkpoint 3

## What matters most

- TODO: effects from the final model

## Test it properly

- TODO: training data, new people, left-out countries, and round 9

## How sure is this?

- TODO: sensitivity to missing answers, weights, and the people in the sample
