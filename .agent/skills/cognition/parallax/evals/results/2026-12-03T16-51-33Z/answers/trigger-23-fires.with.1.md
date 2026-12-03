I couldn't find any experiment details. The working directory is empty, and your message doesn't describe the test. A precise sequential design depends on the numbers below, so I need them before I can set boundaries or run a power simulation.

**What I need from you**

1. **Primary metric and type:** a rate like conversion, a continuous value like revenue per user, or a ratio like CTR per session.
2. **Baseline:** the current rate, or the mean and standard deviation for a continuous metric. Heavy tails in revenue change the approach.
3. **Minimum detectable effect:** the smallest lift worth acting on, as a relative or absolute change.
4. **Traffic:** eligible users per day and the split, such as 50/50 or more than one treatment arm.
5. **Error rates:** α (usually 0.05 two-sided) and the target power (usually 80–90%).
6. **How you'll check results:** fixed interim looks (such as weekly) or continuous monitoring on a dashboard.
7. **Stopping rules wanted:** stop for efficacy only, or also for futility (binding or non-binding), and any harm or guardrail metrics.
8. **Constraints:** a minimum run time (such as two full weeks to cover day-of-week cycles) and a maximum run time.

**What I'll deliver**

- **Choice of test:**
  - If you'll check at a few fixed looks, a **group-sequential design**. That uses Lan-DeMets alpha spending with an O'Brien-Fleming-type boundary for efficacy and a non-binding beta-spending boundary for futility.
  - If you'll check continuously, an **always-valid test** such as mSPRT or a confidence sequence. That costs more sample size but lets you peek at any time.
- **Sample size:** the fixed-horizon size, the larger maximum size under the sequential design, and the expected size if the effect is zero or equals the MDE.
- **Boundary table:** for each look, the information fraction, the z and p thresholds for efficacy and futility, and the cumulative α spent.
- **Monte Carlo simulation** (around 10k–100k runs) to check the Type I error under no effect, the power at the MDE, how often and when the test stops, and how much the effect estimate is overstated at early stops.
- **Runnable code** in Python or R (using rpact or gsDesign) plus a short analysis plan covering variance reduction (CUPED), a sample-ratio-mismatch check, guardrail metrics and how to report the result.

If you just want a worked example, I can design one now on clearly labelled assumptions: a 5% baseline conversion rate, a 5% relative MDE, 20k users a day split 50/50, α = 0.05 two-sided, 80% power, and five weekly looks. You'd then swap in your real numbers. Should I go ahead with that, or will you send the actual parameters?
