Below is a general specification. Your question doesn't name a policy, outcome or dataset, so the choice of methods at the end depends on details you'd need to supply.

---

## 1. Define the estimands first

| Question | Estimand |
|---|---|
| Average effect overall | ATE = E[Y(1) − Y(0)] |
| Effect on those treated | ATT |
| Effect for compliers (induced by an instrument) | LATE |
| Effect by subgroup or covariates | CATE τ(x) = E[Y(1) − Y(0) \| X = x] |
| Effect on the outcome distribution | QTE(τ) = Q_{Y(1)}(τ) − Q_{Y(0)}(τ); distributional effect ΔF(y) = F_{Y(1)}(y) − F_{Y(0)}(y) |
| Effect on inequality or poverty | Δ in Gini, Theil, P90/P10, poverty headcount and gap |
| Who gains and who loses | Distribution of individual effects Y(1) − Y(0). This is not point-identified, only bounded. |

**Key distinction:** QTEs compare the quantiles of two marginal distributions. They are **not** the effect on the person at quantile τ unless you assume rank invariance or rank similarity. State which one you mean.

---

## 2. Identification strategy (causal design)

Pick the design based on how treatment was assigned. In rough order of credibility:

1. **Randomized experiment (RCT, A/B test)**
   - Stratified or blocked randomization, pre-registration, a power analysis that includes quantile and subgroup targets.
   - Check balance, attrition (Lee bounds if it differs by arm), noncompliance (ITT plus IV/LATE) and spillovers (cluster or saturation designs).
2. **Regression discontinuity (RD)**
   - Local linear regression with robust bias-corrected inference (Calonico–Cattaneo–Titiunik).
   - Data-driven bandwidth, McCrary or `rddensity` manipulation test, covariate continuity checks, placebo cutoffs.
   - Distributional version: quantile RD or distributional RD.
3. **Instrumental variables**
   - Argue for relevance (first-stage F, or effective F by Montiel Olea–Pflueger), exclusion and monotonicity.
   - Use weak-instrument-robust inference (Anderson–Rubin).
   - Distributional version: IV-QTE (Abadie–Angrist–Imbens) or the Chernozhukov–Hansen IVQR.
4. **Difference-in-differences and event studies**
   - With staggered adoption, use heterogeneity-robust estimators (Callaway–Sant'Anna, Sun–Abraham, de Chaisemartin–D'Haultfœuille, Borusyak–Jaravel–Spiess), not two-way fixed effects.
   - Test pre-trends and run a sensitivity analysis on parallel trends (Rambachan–Roth).
   - Distributional version: changes-in-changes (Athey–Imbens) or distributional DiD (Callaway–Li).
5. **Synthetic control** for few treated units: synthetic DiD or augmented SCM, with placebo/permutation inference.
6. **Selection on observables**
   - Matching, inverse-probability weighting, doubly robust estimators (AIPW, TMLE), or double/debiased ML.
   - Check overlap and trim if needed.
   - Must be paired with sensitivity analysis: Rosenbaum bounds, E-values, or omitted-variable bounds (Cinelli–Hazlett, Oster).

Draw a DAG to justify adjustment sets and to avoid bad controls (mediators and colliders).

---

## 3. Distributional and heterogeneity methods

- **Unconditional QTE:** Firpo (2007) IPW-QTE, or RIF regression (Firpo–Fortin–Lemieux) for effects on quantiles, the Gini and other functionals.
- **Conditional quantile regression:** Koenker–Bassett. This gives conditional effects, not unconditional ones.
- **Counterfactual distributions:** distribution regression (Chernozhukov–Fernández-Val–Melly) and DiNardo–Fortin–Lemieux reweighting, followed by Oaxaca–Blinder-style decomposition.
- **Effects on inequality and poverty indices:** RIF regression or a plug-in from the counterfactual CDFs, with bootstrapped CIs.
- **Heterogeneous effects (CATE):** causal forests (Wager–Athey), meta-learners (S, T, X, R and DR learners), Bayesian causal forests.
  - Validate with best linear predictor and GATES/CLAN (Chernozhukov et al.) and with RATE/TOC curves.
  - Use honest sample splitting and pre-specify subgroups where possible.
- **Distribution of individual effects:** Fréchet–Hoeffding / Makarov bounds, or point estimates under rank-invariance assumptions (test rank similarity across observables).
- **Stochastic dominance tests:** first and second order (Abadie 2002; Barrett–Donald) to support welfare statements.

---

## 4. Inference

- Cluster standard errors at the level of assignment. Use wild cluster bootstrap when there are few clusters.
- For quantiles and the whole distribution, use bootstrap or uniform confidence bands across τ, not pointwise bands only.
- Correct for multiple testing across outcomes, quantiles and subgroups (Romano–Wolf, Benjamini–Hochberg, or pre-registered indices).
- Use randomization inference for experiments and small samples.
- Run power and minimum-detectable-effect calculations for the main and the distributional estimands. Tails need much larger samples.

---

## 5. Robustness and validity checks

- Placebo outcomes and placebo treatment timing or units.
- Sensitivity to unmeasured confounding.
- Alternative specifications, bandwidths and trimming rules, reported in a specification curve.
- Attrition and measurement error: bounds, validation data, administrative linkage.
- External validity: reweight to the target population (transportability) and report who the compliers are (for LATE).
- Spillovers and general equilibrium effects where the treatment is large-scale.

---

## 6. Data requirements

- Outcome measured continuously and precisely enough to resolve quantiles. Avoid heavy top-coding, or model it.
- Pre-treatment covariates and baseline outcomes, which improve precision and enable heterogeneity analysis.
- Panel data or repeated cross-sections for DiD and changes-in-changes.
- Enough sample in the tails and subgroups of interest.

---

## 7. Choosing methods

| Setting | Average effect | Distributional effect |
|---|---|---|
| RCT | Difference in means or ANCOVA | Unconditional QTE, distribution regression, causal forest |
| RCT with noncompliance | IV / LATE | IV-QTE (Abadie–Angrist–Imbens) |
| Cutoff-based assignment | RD | Quantile or distributional RD |
| Policy rollout over time | Robust staggered DiD | Changes-in-changes, distributional DiD |
| Observational data with rich covariates | AIPW or double ML | Firpo IPW-QTE, DFL reweighting, RIF + DML, plus sensitivity analysis |
| Few aggregate units | Synthetic control or synthetic DiD | Distributional synthetic control |

---

## Recommended deliverable structure

1. Pre-analysis plan stating the estimands, design, primary and secondary outcomes, quantiles (e.g., τ = 0.1, 0.25, 0.5, 0.75, 0.9) and subgroups.
2. Main ATE/ATT estimate.
3. QTE curve with uniform bands, plus effects on inequality indices.
4. CATE analysis with validation (BLP/GATES).
5. Robustness and sensitivity appendix.
6. Explicit statement of assumptions and of what is and isn't identified, especially the difference between QTE and individual effects.

If you share the treatment, the outcome, how assignment happened and what data you have, I can narrow this to a specific design with estimators, code (R or Python) and a power calculation.
