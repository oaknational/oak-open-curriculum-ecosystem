I've written a draft plan for the experiment. Your working directory is empty, so I had no information about your product, users, traffic or current metrics. Everything marked **[assume]** is a placeholder you need to replace with real values.

**Status: provisional.** The design is sound enough to refine but not ready to run, because the baseline numbers, the learning measure, how many users you have, and approvals are all unknown. I reviewed it myself with no independent check, so it needs an independent review before anyone is exposed to it.

---

## 1. The decision and the main risk

- **Decision:** ship the new recommender (B), or keep the current experience (A, the control), or ship it to only some users.
- **The likely way this goes wrong:** recommenders often get more clicks by steering learners toward easier, shorter or more familiar material. Learners feel they are making progress, clicks and completions go up, and learning stays flat or drops. The reverse can also happen: a recommender that really helps learning can *reduce* clicks because learners need less browsing. **So clicks are only a diagnostic. They can't count as success.**
- **Ship threshold [assume]:** delayed learning improves by at least 0.05 standard deviations (SD), long-term return is no worse than −1 percentage point, and no guardrail is breached.

## 2. Defining "meaningful learning" so the recommender can't bias it

This is the most important design choice. If learning is measured only on the content the recommender picked, then **the treatment changes the test**, and the two groups can't be compared.

- **Primary outcome:** a delayed retention-and-transfer score. It comes from short probe quizzes given to **both groups from one shared item pool**, at **7 and 30 days** after a learner first sees the feature. The pool should include transfer items (applying a skill in a new context), not just recall.
- **Adjustment for starting level:** use a pre-test or prior mastery estimate taken before assignment. This also makes the estimate more precise (a technique called CUPED).
- **Check the measure first:** in a pilot, confirm the probes are reliable and that scores correlate with an outside outcome such as course grades, certification passes or teacher ratings. Without that, the probe score stands in for learning only by assumption.
- **The risk of missing quizzes:** if B changes who bothers to take the quizzes, the comparison is biased. Treat quiz completion as a guardrail. Analyse everyone as assigned, whether or not they used the feature (intent-to-treat), and report bounds and imputation checks for missing scores.

## 3. Long-term return

- **Secondary outcome:** the share of learners with at least one **learning-active day** in days 22–30 and 61–90. A learning-active day means a session with real practice or assessment, not just opening the app.
- **Long-term holdout:** keep about 5% of users on A for 3–6 months after launch. This catches a novelty effect fading, or harm that shows up slowly, such as learners settling into easier material.

## 4. Who gets randomised and how

- **Default:** randomise by learner, with assignment that stays the same across devices.
- **Use whole classes or cohorts instead if** teachers, shared assignments or peers link learners. In that case one learner's group can affect another's outcome, and you must randomise by class or school and analyse at that level.
- **Recommender training data:** if the model retrains on all users' interactions, the control group's data shapes the treatment. Freeze the model or train it only on the treatment group's data during the test.
- **Analysis:** analyse everyone as originally assigned, with outcomes counted from the first time the feature is shown.

## 5. Metrics

| Role | Metric |
|---|---|
| **Primary** | 30-day delayed probe score, standardised and adjusted for starting level |
| **Key secondary** | Learning-active return in days 22–30, then 61–90 from the holdout |
| **Diagnostic (explains why)** | Clicks and click-through rate; difficulty of recommended items relative to learner level; topic variety; amount of practice versus passive content; 7-day probe score |
| **Guardrails (must not get worse)** | Difficulty drifting downward; completion of teacher-set or required curriculum; quiz completion rate; time burden and late-night use; opt-outs; latency and errors; accessibility (screen readers, low bandwidth) |
| **Data quality** | Sample ratio mismatch (SRM: the actual A/B split differs from the planned split, which usually signals a bug); exposure logging; joins between quiz results and assignment |

**Groups to check in advance:** learners who start low, learners who start high, new versus returning learners, accessibility users, and low-connectivity users. If the average improves but low starters fall further behind, that is a guardrail failure, not a win.

## 6. Sample size (illustrative, with assumed inputs)

**Learning score:** each group needs about 15.7 ÷ d² completers, where d is the effect size in SD (5% two-sided significance, 80% power).
- d = 0.10: ~1,570 completers per group, or ~1,000 with pre-test adjustment (correlation of 0.6).
- d = 0.05: ~6,300 per group, or ~4,000 with adjustment.
- Divide by the quiz completion rate. At 50%, you need twice as many learners assigned.

**Return:** with a 40% baseline and a 2 percentage point change, you need ~9,500 per group.

**If you randomise by class:** multiply by the design effect, 1 + (m−1)·ICC. Here m is the class size and ICC is how similar learners in the same class are. With m = 25 and ICC = 0.15, that is ×4.6, which often decides whether the test is feasible at all.

**Duration:** enrol for 2–4 weeks, plus 30 days of follow-up. That is about 8–10 weeks before the main readout, then the 90-day holdout. Avoid exam periods and term breaks, or balance across them.

## 7. When to look at results, and the ship rule

- **Learning outcomes:** analyse once, at a fixed point. Nobody stops the test early based on these results.
- **Guardrails:** monitor continuously, with separate pre-set kill thresholds.
- **Order of decisions:** test learning first. Only if learning passes, assess return against its non-inferiority margin. Then check guardrails.
  - **Ship:** learning ≥ threshold, return not worse than the margin, guardrails pass.
  - **Don't ship / redesign:** clicks up but learning flat. That is the failure this test exists to catch.
  - **Inconclusive:** intervals span the threshold. Do not extend the test just because a result narrowly missed.

## 8. Risks to users and rollback

If learners are minors or in schools, you need ethics review, consent or a lawful basis, and agreements with schools. The control group keeps the current experience, so nobody loses something known to help. Ramp in stages: internal users, then 1%, then 10%, then the planned 50/50 split. Keep a kill switch, and keep assignment fixed throughout the ramp.

## 9. Assumptions that could break the conclusions

These are the links between what you measure and what you conclude:
- **Clicks → learning:** assumed not to hold, so clicks are diagnostic only.
- **30-day probe → lasting learning:** depends on validating the probe against an outside outcome.
- **30–90-day return → long-term value:** the holdout tests this.
- **Test population → everyone at full rollout:** fails if eligibility excluded low-connectivity users or particular classes.

**Revisit the conclusions if** the holdout shows learning or return reversing, recommended difficulty drifts after launch, or the probe stops correlating with the outside outcome.

---

**Before this can run:**
1. The product and who the learners are, including whether classes or teachers link them.
2. Baselines: probe score SD, quiz completion rate, 30-day return rate, and weekly traffic.
3. Whether a shared assessment pool exists or has to be built and piloted.
4. What the recommender optimises for. A click-trained model makes the main risk much more likely, and you might add a third arm trained on a learning objective.
5. Product, data, privacy, accessibility and ethics approvals.
6. An independent review of this plan.

If you give me those details, I can put this into a versioned plan with the sample sizes recalculated from your real numbers.
