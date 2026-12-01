I couldn't find a trial definition, so I can't calculate a sample size yet.

The working directory (`<workspace>`) is empty, and the repository above it has only git config files and no commits. I wasn't allowed to read the memory directory, so if the design is saved there, I can't see it. Nothing from an earlier conversation carries over to this one either.

Please paste the design or point me to the file. I need:

1. **Primary outcome type:** continuous, binary, time-to-event or count.
2. **Expected effect:**
   - Continuous: the difference in means and the standard deviation (SD).
   - Binary: the expected proportion in each arm, e.g. 30% vs 20%.
   - Time-to-event: the hazard ratio, the control event rate, and accrual and follow-up times.
3. **Hypothesis:** superiority, non-inferiority (with the margin) or equivalence.
4. **Alpha (α) and sidedness:** the default is two-sided 0.05.
5. **Power:** usually 80% or 90%.
6. **Allocation ratio:** default 1:1.
7. **Expected dropout or loss to follow-up**, in %.
8. **Design features, if any:** clustering (cluster size and ICC), crossover, multiple arms, interim analyses, or a baseline covariate adjustment (ANCOVA) correlation.

To show what the result will look like: a two-arm, 1:1 superiority trial with a continuous outcome, two-sided α = 0.05 and 80% power needs about **n = 2·(1.96 + 0.84)²·SD² / Δ² ≈ 15.7·(SD/Δ)² per arm**. That number is then divided by (1 − dropout). For example, a difference of half an SD (Δ/SD = 0.5) needs 63 per arm, or 70 per arm with 10% dropout.

Once I have the parameters, I'll give exact figures with the formula, the assumptions, and a short sensitivity table.
