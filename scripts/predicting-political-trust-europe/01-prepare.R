# Step 1 of the analysis in content/writing/predicting-political-trust-europe/: read two rounds of the
# European Social Survey, name and recode the candidate predictors, and set the test people aside.
#   Rscript scripts/predicting-political-trust-europe/01-prepare.R
#
# Needs ESS rounds 9 and 11 (edition 3.3 and 4.3, .sav) in data/ess/: https://ess.sikt.no/en/data-portal
# Writes train.rds, test.rds, and round9.rds to data/predicting-political-trust-europe/ (not in git).
suppressPackageStartupMessages(library(tidyverse))

out <- here::here("data/predicting-political-trust-europe")
dir.create(out, showWarnings = FALSE, recursive = TRUE)

# Every candidate was asked in both rounds. Left out: interview details, questions only for some people
# (such as workers), answers that differ by country (such as party voted for), and data on relatives.
# coding: "keep" as asked | "flip" so that higher means more (max = highest valid code)
#         "yes" 1 = yes, 0 = no | "group" unordered categories
variables <- tribble(
  ~name                 , ~ess       , ~topic         , ~coding , ~max , ~label                               ,
  "trust"               , "trstplt"  , "outcome"      , "keep"  ,   10 , "Trust in politicians"               ,
  # The same set of questions as the outcome: only to show the leak, never in a real model
  "trust_parties"       , "trstprt"  , "leak"         , "keep"  ,   10 , "Trust in parties"                   ,
  "trust_parliament"    , "trstprl"  , "leak"         , "keep"  ,   10 , "Trust in parliament"                ,
  "trust_courts"        , "trstlgl"  , "leak"         , "keep"  ,   10 , "Trust in the legal system"          ,
  "trust_police"        , "trstplc"  , "leak"         , "keep"  ,   10 , "Trust in the police"                ,
  "trust_eu"            , "trstep"   , "leak"         , "keep"  ,   10 , "Trust in the European Parliament"   ,
  "trust_un"            , "trstun"   , "leak"         , "keep"  ,   10 , "Trust in the United Nations"        ,
  "sat_government"      , "stfgov"   , "performance"  , "keep"  ,   10 , "Satisfied with government"          ,
  "sat_democracy"       , "stfdem"   , "performance"  , "keep"  ,   10 , "Satisfied with democracy"           ,
  "sat_economy"         , "stfeco"   , "performance"  , "keep"  ,   10 , "Satisfied with economy"             ,
  "sat_education"       , "stfedu"   , "performance"  , "keep"  ,   10 , "State of education"                 ,
  "sat_health"          , "stfhlth"  , "performance"  , "keep"  ,   10 , "State of health services"           ,
  "have_say"            , "psppsgva" , "politics"     , "keep"  ,    5 , "System lets people have a say"      ,
  "have_influence"      , "psppipla" , "politics"     , "keep"  ,    5 , "System lets people have influence"  ,
  "able_active"         , "actrolga" , "politics"     , "keep"  ,    5 , "Able to take part in politics"      ,
  "confident_active"    , "cptppola" , "politics"     , "keep"  ,    5 , "Confident to take part in politics" ,
  "interest"            , "polintr"  , "politics"     , "flip"  ,    4 , "Interest in politics"               ,
  "news_minutes"        , "nwspol"   , "politics"     , "keep"  , NA   , "Political news per day (minutes)"   ,
  "close_party"         , "clsprty"  , "politics"     , "yes"   ,    2 , "Close to a party"                   ,
  "voted"               , "vote"     , "politics"     , "group" ,    3 , "Voted (yes, no, not eligible)"      ,
  "left_right"          , "lrscale"  , "politics"     , "keep"  ,   10 , "Left to right"                      ,
  "contacted"           , "contplt"  , "politics"     , "yes"   ,    2 , "Contacted a politician"             ,
  "badge"               , "badge"    , "politics"     , "yes"   ,    2 , "Wore a campaign badge"              ,
  "petition"            , "sgnptit"  , "politics"     , "yes"   ,    2 , "Signed a petition"                  ,
  "boycott"             , "bctprd"   , "politics"     , "yes"   ,    2 , "Boycotted products"                 ,
  "posted"              , "pstplonl" , "politics"     , "yes"   ,    2 , "Posted about politics"              ,
  "people_trust"        , "ppltrst"  , "other people" , "keep"  ,   10 , "Most people can be trusted"         ,
  "people_fair"         , "pplfair"  , "other people" , "keep"  ,   10 , "Most people are fair"               ,
  "people_helpful"      , "pplhlp"   , "other people" , "keep"  ,   10 , "Most people are helpful"            ,
  "meet_friends"        , "sclmeet"  , "other people" , "keep"  ,    7 , "Meets friends"                      ,
  "confidants"          , "inprdsc"  , "other people" , "keep"  ,    6 , "People to talk to"                  ,
  "social_active"       , "sclact"   , "other people" , "keep"  ,    5 , "Socially active"                    ,
  "crime_victim"        , "crmvct"   , "other people" , "yes"   ,    2 , "Victim of crime"                    ,
  "feel_safe"           , "aesfdrk"  , "other people" , "flip"  ,    4 , "Feels safe after dark"              ,
  "discriminated"       , "dscrgrp"  , "other people" , "yes"   ,    2 , "In a discriminated group"           ,
  "immigration_economy" , "imbgeco"  , "values"       , "keep"  ,   10 , "Immigration good for economy"       ,
  "immigration_culture" , "imueclt"  , "values"       , "keep"  ,   10 , "Immigration good for culture"       ,
  "immigration_country" , "imwbcnt"  , "values"       , "keep"  ,   10 , "Immigration good for country"       ,
  "allow_same"          , "imsmetn"  , "values"       , "flip"  ,    4 , "Allow immigrants, same ethnicity"   ,
  "allow_different"     , "imdfetn"  , "values"       , "flip"  ,    4 , "Allow immigrants, other ethnicity"  ,
  "allow_poorer"        , "impcntr"  , "values"       , "flip"  ,    4 , "Allow immigrants, poorer countries" ,
  "eu_further"          , "euftf"    , "values"       , "keep"  ,   10 , "EU should go further"               ,
  "attached_country"    , "atchctr"  , "values"       , "keep"  ,   10 , "Attached to own country"            ,
  "attached_europe"     , "atcherp"  , "values"       , "keep"  ,   10 , "Attached to Europe"                 ,
  "redistribute"        , "gincdif"  , "values"       , "flip"  ,    5 , "Reduce income differences"          ,
  "gay_free"            , "freehms"  , "values"       , "flip"  ,    5 , "Gay people live as they wish"       ,
  "gay_not_ashamed"     , "hmsfmlsh" , "values"       , "keep"  ,    5 , "Not ashamed of gay relative"        ,
  "gay_adoption"        , "hmsacld"  , "values"       , "flip"  ,    5 , "Gay couples may adopt"              ,
  "religious"           , "rlgdgr"   , "values"       , "keep"  ,   10 , "Religious"                          ,
  "attend_services"     , "rlgatnd"  , "values"       , "flip"  ,    7 , "Attends religious services"         ,
  "pray"                , "pray"     , "values"       , "flip"  ,    7 , "Prays"                              ,
  "life_satisfaction"   , "stflife"  , "life"         , "keep"  ,   10 , "Satisfied with life"                ,
  "happy"               , "happy"    , "life"         , "keep"  ,   10 , "Happy"                              ,
  "health"              , "health"   , "life"         , "flip"  ,    5 , "Good health"                        ,
  "limited_by_health"   , "hlthhmp"  , "life"         , "flip"  ,    3 , "Limited by health"                  ,
  "income_feeling"      , "hincfel"  , "life"         , "flip"  ,    4 , "Copes on income"                    ,
  "income_decile"       , "hinctnta" , "life"         , "keep"  ,   10 , "Household income (decile)"          ,
  "was_unemployed"      , "uemp3m"   , "life"         , "yes"   ,    2 , "Ever unemployed over 3 months"      ,
  "activity"            , "mnactic"  , "life"         , "group" ,    9 , "Main activity"                      ,
  "union"               , "mbtru"    , "life"         , "flip"  ,    3 , "Union member"                       ,
  "age"                 , "agea"     , "background"   , "keep"  , NA   , "Age"                                ,
  "gender"              , "gndr"     , "background"   , "group" ,    2 , "Gender"                             ,
  "education"           , "eduyrs"   , "background"   , "keep"  , NA   , "Education (years)"                  ,
  "education_level"     , "eisced"   , "background"   , "keep"  ,    7 , "Education (level)"                  ,
  "city"                , "domicil"  , "background"   , "flip"  ,    5 , "Lives in a bigger place"            ,
  "household"           , "hhmmb"    , "background"   , "keep"  , NA   , "People in household"                ,
  "born_here"           , "brncntr"  , "background"   , "yes"   ,    2 , "Born in the country"                ,
  "father_born_here"    , "facntr"   , "background"   , "yes"   ,    2 , "Father born in the country"         ,
  "mother_born_here"    , "mocntr"   , "background"   , "yes"   ,    2 , "Mother born in the country"         ,
  "marital"             , "maritalb" , "background"   , "group" ,    6 , "Marital status"                     ,
  "course"              , "atncrse"  , "background"   , "yes"   ,    2 , "Took a course last year"
)
stopifnot(!anyDuplicated(variables$name), !anyDuplicated(variables$ess))

recode_one <- function(x, coding, max) {
  value <- as.numeric(haven::zap_labels(haven::zap_missing(x)))
  if (!is.na(max)) {
    value[value > max] <- NA # "Other", such as code 55 in eisced
  }
  switch(coding, keep = value, flip = max + 1 - value, yes = as.numeric(value == 1), group = factor(value))
}

# Why an answer is missing: "Refusal", "Don't know", "No answer", "Not applicable", ...
missing_reason <- function(x, recoded) {
  labels <- attr(x, "labels")
  reason <- names(labels)[match(as.numeric(haven::zap_labels(unclass(x))), labels)]
  reason[!is.na(recoded)] <- NA
  reason[is.na(recoded) & is.na(reason)] <- "Blank"
  str_remove(reason, "\\*$")
}

read_round <- function(file) {
  path <- here::here("data/ess", file)
  if (!file.exists(path)) {
    stop("Not in data/ess/: ", file)
  }
  raw <- haven::read_sav(path, user_na = TRUE, col_select = all_of(c("idno", "cntry", "anweight", variables$ess)))
  people <- pmap(variables[c("ess", "coding", "max")], \(ess, coding, max) recode_one(raw[[ess]], coding, max)) |>
    set_names(variables$name) |>
    as_tibble() |>
    mutate(
      id = paste(raw$cntry, raw$idno),
      country = as.character(raw$cntry),
      weight = as.numeric(raw$anweight),
      .before = 1
    )
  why <- map2(variables$ess, variables$name, \(ess, name) missing_reason(raw[[ess]], people[[name]])) |>
    set_names(variables$name) |>
    as_tibble()
  # Nobody can be learned from or scored without an answer on the outcome
  answered <- !is.na(people$trust)
  cat(sprintf(
    "%s: %s people, %d countries, %d without an answer on trust\n",
    file,
    format(nrow(people), big.mark = ","),
    n_distinct(people$country),
    sum(!answered)
  ))
  list(people = people[answered, ], why = why[answered, ])
}

round11 <- read_round("ESS11e04_3.sav")
round9 <- read_round("ESS9e03_3.sav")

# 80% to learn from, 20% to test on, with the same share of every country in both.
# pool = 0: by default, rsample lumps together groups below 10% of the data, which is every country here.
set.seed(2026)
split <- rsample::initial_split(round11$people, prop = 0.8, strata = country, pool = 0)
in_train <- split$in_id
part <- \(rows) list(people = round11$people[rows, ], why = round11$why[rows, ])

saveRDS(part(in_train), file.path(out, "train.rds"))
saveRDS(part(-in_train), file.path(out, "test.rds"))
saveRDS(round9, file.path(out, "round9.rds"))
saveRDS(variables, file.path(out, "variables.rds"))
cat("Train:", length(in_train), "| test:", nrow(round11$people) - length(in_train), "\n")
