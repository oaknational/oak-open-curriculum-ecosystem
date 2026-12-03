I need a few inputs to give you an exact number. In the meantime, here are the formulas and some worked examples you can use.

## What I need from you

1. **Outcome type:** a conversion rate (binary) or an average (continuous, like revenue or time spent)?
2. **Baseline:** the current rate (e.g. 10%), or the current mean and standard deviation.
3. **Minimum detectable effect (MDE):** the smallest change worth detecting (e.g. 10% → 12%).
4. **Significance level (α):** 0.05 if you don't specify, two-sided.
5. **Power (1−β):** 80% if you don't specify.
6. **Split:** 50/50 if you don't specify.

## Formulas (per arm, equal split)

**Binary outcome (two proportions):**

n = (z₁₋α/₂ + z₁₋β)² × [p₁(1−p₁) + p₂(1−p₂)] / (p₁ − p₂)²

**Continuous outcome (two means):**

n = 2σ² × (z₁₋α/₂ + z₁₋β)² / δ²

With α = 0.05 and 80% power, (1.96 + 0.842)² ≈ **7.85**.

## Worked examples (α = 0.05, 80% power)

| Scenario | Per arm | Total |
|---|---|---|
| Conversion rate 10% → 12% | ~3,839 | ~7,678 |
| Conversion rate 10% → 11% | ~14,750 | ~29,500 |
| Mean, small effect (d = 0.2) | ~394 | ~788 |
| Mean, medium effect (d = 0.5) | ~64 | ~128 |
| Mean, large effect (d = 0.8) | ~26 | ~52 |

(d = δ/σ, the effect size in standard-deviation units.)

## Things that change the answer

- **Smaller effects get expensive fast.** Halving the MDE roughly quadruples the sample size.
- **Higher power:** 90% power instead of 80% needs about 34% more samples.
- **Several variants or metrics:** correcting for multiple comparisons (e.g. Bonferroni) means you need more samples.
- **Peeking at results:** checking repeatedly before the end raises false positives, unless you use a sequential design.
- **Uneven splits:** with a ratio of k:1, the total sample size goes up by about (1+k)²/(4k).
- **Clustered randomization:** if you randomize by user but measure by session, multiply by the design effect.

Send me your numbers and I'll calculate the exact sample size. I can also write a script (Python or R) that does it and estimates how long the test will take at your traffic level.
