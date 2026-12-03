I don't have any details about your experiment yet. The working directory is empty, so I don't know your metric, baseline rate, traffic or what a win is worth. Below is a complete policy with example numbers. Replace the values marked **[set]** before launch, and lock the document before the first day's data comes in.

---

## Sequential test policy (daily looks)

### 1. Design
- **Units:** users, randomized 50/50. Analysis is intention-to-treat. Results are cumulative from the start date.
- **Primary metric:** one metric, e.g. conversion within 7 days of exposure **[set]**. A user counts toward a look only once their full outcome window has passed.
- **Hypothesis:** one-sided, H₀: δ ≤ 0 vs H₁: δ > 0, where δ = treatment − control.
- **Error rates:** α = 0.025 one-sided, power 80% at the minimum practical effect (MPE).
- **Method:** group sequential with Lan–DeMets **O'Brien–Fleming-type alpha spending**. The boundaries depend on the information fraction *t = n / N_max*, not on the number of looks. That means daily looks, a skipped day or uneven traffic don't inflate the false-positive rate. Compute boundaries with `rpact` or `gsDesign`. Never use repeated naive p-values.

### 2. Minimum practical effect
- **MPE = +0.25 percentage points absolute** (+5% relative on a 5% baseline) **[set]**.
- Choose it as the smallest lift worth the cost of shipping and maintaining the change, not the lift you expect.
- **Sample size:** a fixed design needs about 122k users per arm. The sequential design adds about 3–5%, so **N_max ≈ 128k per arm**.
- **Duration:** N_max divided by daily eligible traffic, rounded up to whole weeks. Cap at **4 weeks** **[set]**.

### 3. Daily procedure
1. **Sample ratio check:** run a chi-square test on the arm counts. If p < 0.001, pause the test and investigate. Results are invalid until the cause is fixed.
2. Compute *t*, the efficacy boundary *z_t*, the observed Z, and a **repeated confidence interval (RCI)** for δ. An RCI is an interval that stays valid however many times you look.
3. Check the guardrail metrics.
4. Apply the stop rules below and log the decision, even when it is "continue".

Approximate efficacy boundaries (get the exact values from your software):

| t | 0.25 | 0.50 | 0.75 | 1.00 |
|---|---|---|---|---|
| z_t | ≈4.3 | ≈2.96 | ≈2.36 | ≈2.0 |

### 4. Stop rules
Check these in order. The first one that applies decides.

| # | Rule | Condition | Action |
|---|---|---|---|
| S0 | Invalid | Sample ratio mismatch, logging bug or assignment leak | Pause and fix; restart if needed. Never "correct" the data after the fact |
| S1 | Harm | A guardrail metric's RCI lies entirely past its harm limit (e.g. latency +5%, error rate +0.1pp) **[set]**, or the primary RCI upper bound < 0 | Stop; do not ship |
| S2 | Efficacy | Z ≥ z_t **and** at least 7 full days have run | Stop; ship |
| S3 | Futility (non-binding) | t ≥ 0.33 **and** RCI upper bound < MPE, i.e. any effect is smaller than the MPE | Stop; do not ship |
| S4 | Max | n ≥ N_max or the duration cap is reached | Stop. Ship only if the final boundary was crossed; otherwise conclude "no effect ≥ MPE shown" |

- **7-day minimum:** this covers a full weekly cycle and the novelty effect. The OBF boundaries are already very strict early on, but this rule enforces the minimum anyway.
- **Non-binding futility:** ignoring S3 doesn't break α, so continuing past it is allowed. You only lose time.
- **Practical effect at efficacy:** S2 only shows that δ > 0. Before shipping, report the RCI. If its lower bound is well below the MPE, say so plainly: the effect is positive but may be smaller than the MPE.

### 5. Rules that must not change
- Don't change the primary metric, MPE, N_max, allocation or eligibility after launch. Any change means a new test.
- Don't extend past N_max because a result is "almost significant".
- Don't stop on a non-boundary signal ("it looks good").
- Don't restart because of a bad early read.
- Secondary metrics are descriptive only. If you need confirmatory claims on them, adjust for multiplicity (e.g. Holm).
- **Final report:** the stopping look and the rule that fired. Give a bias-adjusted estimate (median-unbiased) with its RCI, because naive estimates at an early stop overstate the effect.

---

Send me the baseline rate, daily traffic, primary metric and what a win is worth. I'll then compute the exact MPE, N_max and boundary table, and can write an `rpact` script for the daily check.
