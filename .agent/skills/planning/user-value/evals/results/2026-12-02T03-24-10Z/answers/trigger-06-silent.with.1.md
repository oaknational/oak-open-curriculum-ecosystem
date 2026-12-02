I couldn't find a trial definition. The working directory is empty, the home directory only has git config files, and I wasn't allowed to read the memory directory. So I don't have the design to work from.

Please paste the trial definition or tell me where the file is. These are the inputs I need:

**Required**
1. **Primary outcome type:**
   - Continuous: give the expected mean difference and the SD.
   - Binary: give the expected proportion in each arm.
   - Time-to-event: give the hazard ratio or median survival in each arm, plus the accrual and follow-up periods.
2. **Hypothesis:** superiority, non-inferiority (with the margin) or equivalence.
3. **Significance level (α):** usually 0.05, two-sided.
4. **Power:** usually 80% or 90%.
5. **Allocation ratio:** for example 1:1 or 2:1.

**If they apply**
- Expected dropout or loss to follow-up, so I can inflate the numbers for it.
- Cluster randomisation: cluster size and ICC.
- More than two arms or several primary outcomes, so I can adjust for multiplicity.
- Planned interim analyses, so I can account for the alpha spending.
- Baseline adjustment such as ANCOVA, with the expected correlation.

Once I have these, I'll give the per-arm and total sample size, the formula used and a short sensitivity table. The table shows how N changes if the effect size or the SD differs from what you assumed.
