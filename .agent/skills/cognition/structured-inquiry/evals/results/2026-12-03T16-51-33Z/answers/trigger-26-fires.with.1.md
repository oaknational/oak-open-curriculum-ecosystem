# Cluster-randomised trial design: power and CI width

I don't know your setting, so this uses a generic two-arm parallel trial. Change the inputs below and the same formulas apply.

## 1. Reference design

| Element | Choice |
|---|---|
| Units | Clusters (e.g. schools or GP practices), randomised 1:1. Stratify or pair-match on size and baseline outcome. |
| Clusters | k = 20 per arm, 40 in total. |
| Outcome | Continuous, measured at individual level, in standardised units (SD = 1). |
| Target effect | d = 0.25 SD |
| Test | α = 0.05 two-sided. Use t on 2k − 2 = 38 degrees of freedom, because 40 clusters is a small sample. |
| Analysis | Linear mixed model with a random cluster intercept, adjusted for stratum and baseline. Use Kenward–Roger or Satterthwaite degrees of freedom. GEE is acceptable only with a small-sample sandwich correction. |
| Dropout | Two separate kinds: individuals lost within clusters, and whole clusters lost. |

**Formulas**

- Effective cluster size after individual dropout r: m′ = m(1 − r)
- Standard error of the difference: SE = √[ 2(ρ + (1 − ρ)/m′) / k ]
- Power ≈ Φ(d/SE − t₀.₉₇₅,₂ₖ₋₂)
- Half-width of the 95% CI = t₀.₉₇₅,₂ₖ₋₂ × SE (in SD units)

I worked the numbers out by hand from these formulas, so treat them as accurate to about ±1 percentage point.

## 2. Power with 20 clusters per arm and d = 0.25

**No dropout**

| ICC \ m | 10 | 20 | 40 | 80 |
|---|---|---|---|---|
| 0.01 | 0.64 | 0.89 | 0.99 | >0.99 |
| 0.02 | 0.61 | 0.84 | 0.96 | 0.99 |
| 0.05 | 0.52 | 0.69 | 0.81 | 0.88 |
| 0.10 | 0.42 | 0.52 | 0.59 | 0.64 |

**20% individual dropout**

| ICC \ m | 10 | 20 | 40 | 80 |
|---|---|---|---|---|
| 0.01 | 0.56 | 0.82 | 0.97 | >0.99 |
| 0.02 | 0.53 | 0.77 | 0.93 | 0.99 |
| 0.05 | 0.46 | 0.64 | 0.78 | 0.86 |
| 0.10 | 0.38 | 0.49 | 0.57 | 0.62 |

## 3. Half-width of the 95% CI (SD units, no dropout)

| ICC \ m | 10 | 20 | 40 | 80 | m → ∞ |
|---|---|---|---|---|---|
| 0.01 | 0.21 | 0.16 | 0.12 | 0.10 | 0.05 |
| 0.02 | 0.22 | 0.17 | 0.13 | 0.11 | 0.06 |
| 0.05 | 0.24 | 0.20 | 0.17 | 0.16 | 0.14 |
| 0.10 | 0.28 | 0.24 | 0.22 | 0.21 | 0.20 |

The last column is the best precision you can reach with 20 clusters per arm, however many people you recruit in each cluster.

## 4. Clusters per arm for 80% power

This assumes d = 0.25, m = 20 and 20% individual dropout (m′ = 16):

| ICC | 0.01 | 0.02 | 0.05 | 0.10 |
|---|---|---|---|---|
| Clusters per arm | 19 | 22 | 29 | 41 |

## 5. What the grids show

1. **ICC matters most.** Moving from ICC 0.02 to 0.05 costs more power than any change in cluster size. Plan for the upper end of the published ICC range for your outcome, not the point estimate.
2. **Larger clusters stop helping quickly.** When ICC ≥ 0.05, going from m = 40 to m = 80 adds little. Add clusters rather than people per cluster.
3. **Individual dropout costs little when ICC is high or clusters are large.** At ICC 0.05 and m = 40, 20% dropout lowers power only from 0.81 to 0.78. You can largely make up for it by recruiting more people per cluster, provided the data are missing at random.
4. **Losing whole clusters is much worse.** If 2 of the 20 clusters in each arm drop out (ICC 0.05, m = 20), power falls from 0.69 to 0.64. Recruiting more people per cluster won't make up for it. Budget for spare clusters: about 10% for cluster attrition is a common assumption.
5. **Unequal cluster sizes need an adjustment.** Use the design effect DE = 1 + ((1 + CV²)m − 1)ρ. A coefficient of variation of about 0.4 to 0.7 is typical and usually adds 1 to 4 clusters per arm.
6. **Baseline adjustment often helps.** Adjusting for a baseline measure with correlation r reduces the variance by roughly a factor of (1 − r²). It often reduces the cluster-level variance even more. This is usually the cheapest way to gain power.

## 6. R script to reproduce and extend

I couldn't run code in this session, so I haven't executed this script.

```r
grid <- expand.grid(k = 20, m = c(10, 20, 40, 80), icc = c(.01, .02, .05, .10),
                    drop_i = c(0, .1, .2, .3), drop_c = c(0, .1), cv = c(0, .5), d = .25)
calc <- function(k, m, icc, drop_i, drop_c, cv, d, alpha = .05) {
  kk <- floor(k * (1 - drop_c)); mm <- m * (1 - drop_i)
  de <- 1 + ((1 + cv^2) * mm - 1) * icc
  se <- sqrt(2 * de / (kk * mm)); df <- 2 * kk - 2; tc <- qt(1 - alpha/2, df)
  c(power = 1 - pt(tc, df, ncp = d / se) + pt(-tc, df, ncp = d / se),  # noncentral t
    halfwidth = tc * se)
}
res <- cbind(grid, t(mapply(calc, grid$k, grid$m, grid$icc, grid$drop_i,
                            grid$drop_c, grid$cv, grid$d)))
```

To check the results, compare them with `clusterPower` or `CRTSize`, or with a simulation that fits `lme4` models to about 1,000 simulated datasets per scenario. For a binary outcome, swap SD = 1 for √(p(1 − p)) and use ICCs on the proportion scale.

If you tell me the outcome, a plausible effect size, the range of ICCs you expect, and the practical limits on clusters and cluster size, I'll redo the grids for your actual trial.
