# Statistical power

**Statistical power is the probability that a test detects an effect when that effect really exists.** Put another way, it is the chance of correctly rejecting a false null hypothesis.

Power = 1 − β, where β is the probability of a **Type II error** (a false negative, meaning you miss a real effect).

## The four outcomes of a test

|                        | H₀ is actually true          | H₀ is actually false (real effect) |
|------------------------|------------------------------|------------------------------------|
| **Reject H₀**          | Type I error (α), false positive | ✅ **Power (1 − β)**             |
| **Fail to reject H₀**  | ✅ Correct (1 − α)           | Type II error (β), false negative  |

The usual convention is α = 0.05 and power = 0.80. That means accepting a 5% false-positive rate and a 20% chance of missing a real effect.

## What determines power

1. **Effect size.** Bigger true effects are easier to detect. A drug that lowers blood pressure by 20 mmHg is easier to catch than one that lowers it by 2.
2. **Sample size (n).** More data shrinks the standard error, so the signal stands out from the noise. This is usually the factor you can control.
3. **Variability (σ).** Noisier data hides effects. Better measurement, matched designs or covariates can reduce it.
4. **Significance level (α).** A looser threshold (e.g. 0.10) raises power but also raises false positives. A stricter one lowers power.
5. **One- vs two-sided test.** A one-sided test has more power in its chosen direction, but none in the other.
6. **Study design.** Paired or within-subject designs often have much more power than independent groups.

## Intuition

Picture two bell curves. One is the sampling distribution if there is no effect (H₀). The other is the distribution if the true effect exists (H₁). You draw a critical cutoff from H₀ using α. **Power is the share of the H₁ curve that lies beyond that cutoff.** You can increase it by moving the curves apart (a bigger effect) or making them narrower (more data or less noise).

## Example

Suppose you're comparing two groups and expect a standardized effect size of Cohen's d = 0.5 (a "medium" effect). With α = 0.05 (two-sided), you need about **64 people per group** for 80% power. For a small effect (d = 0.2), that rises to about **394 per group**. Required sample size grows with roughly 1/effect², so halving the effect means about 4× the data.

## Why it matters

- **Planning (a priori power analysis).** Work out the sample size you need *before* collecting data. This is the main legitimate use.
- **Underpowered studies are a trap.** They miss real effects. When they do reach significance, they tend to *overestimate* the effect size (the "winner's curse"). This is a major contributor to the replication crisis.
- **A non-significant result isn't proof of no effect.** With low power, "no significant difference" may just mean the study was too small to see one.
- **Avoid post-hoc "observed power."** Computing power from your own observed effect after the study adds no information, because it is a direct function of the p-value. Use confidence intervals or equivalence tests instead.

## Tools

- **R:** `pwr` package, e.g. `pwr.t.test(d = 0.5, power = 0.8, sig.level = 0.05)`
- **Python:** `statsmodels.stats.power`, e.g. `TTestIndPower().solve_power(effect_size=0.5, power=0.8, alpha=0.05)`
- **G\*Power:** free desktop application
- **Simulation:** for complex designs, simulate data under your assumed effect many times and count how often the test is significant.

I can also run a power analysis for a specific study, such as an A/B test or a clinical comparison, or walk through the simulation approach in code.
