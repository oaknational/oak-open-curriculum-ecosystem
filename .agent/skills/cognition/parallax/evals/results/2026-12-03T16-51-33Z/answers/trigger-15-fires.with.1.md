I couldn't find the experiment spec. The working directory (`<workspace>`) is empty, and the only other file in the home directory is `.gitconfig`. The repo has no commits either.

To work out power, the allocation ratio and stopping rules, I need these details. You can paste the spec or answer the list:

1. **Primary metric:** whether it's a binary rate (like conversion) or a continuous value (like revenue per user), plus its current baseline. For a continuous metric I also need its variance or standard deviation.
2. **Minimum detectable effect:** the smallest lift worth acting on, and whether that's relative or absolute.
3. **Unit of randomisation:** user, session or something else. If it isn't the same as the unit you analyse (for example, a per-session metric randomised by user), I'll need to correct for clustering.
4. **Traffic:** eligible units per day and the share you can put into the experiment.
5. **Number of arms:** control plus how many variants.
6. **Error rates:** your significance level and target power. If you have no preference, I'll use 0.05 two-sided and 80%.
7. **Constraints:** the longest the test can run, any minimum length for weekly cycles, how risky or costly the treatment is (this shapes the allocation ratio), and guardrail metrics.
8. **Monitoring:** whether you'll look at results while the test runs, or analyse only once at a fixed end date. This decides whether the stopping rules need group-sequential boundaries.

Once I have these, I'll give you the sample size and runtime, the recommended split with the power cost of any uneven split, and the stopping rules: interim checkpoints with efficacy and futility boundaries, guardrail kill-switches and the sample-ratio-mismatch check.
