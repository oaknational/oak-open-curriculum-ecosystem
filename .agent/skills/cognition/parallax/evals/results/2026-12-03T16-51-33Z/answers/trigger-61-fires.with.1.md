# A/B test plan: onboarding copy

You didn't share any product details, and the working directory is empty. So this plan uses stated assumptions, marked **[ASSUME]**. Replace them with your real numbers before anything goes live. Status: **provisional**. You can use this plan to align your team and set up instrumentation, but don't expose users to it until the open items at the end are resolved.

---

## 1. Decision and theory of change

- **Decision:** ship the new copy (B) in place of the current copy (A), keep A, or redesign.
- **Theory of change:** clearer copy that shows the value sooner → users understand what to do first → more of them reach their first meaningful action → they keep coming back.
- **Ways it could backfire:** copy that pushes urgency or overpromises could raise completion while lowering trust and retention. Shorter copy could leave out setup steps, which shows up later as support tickets. A higher reading level could hurt non-native speakers and screen-reader users.
- **Practical threshold:** ship only if activation improves by **at least 2 percentage points** **[ASSUME]** and no guardrail gets worse. A copy change is cheap to reverse, so the bar for "harmless" can be low. The bar for "worth having two code paths" can't.
- **Check first whether a test is needed:** if you don't know *why* users drop out of onboarding, 5–8 usability sessions may be worth more than a test. Run them first or alongside the test.

## 2. Population, assignment, exposure, estimand

| Item | Design |
|---|---|
| Eligible users | New accounts created during the test window; exclude internal staff, QA, and bots **[ASSUME: onboarding shows after signup]** |
| Randomisation unit | **User ID**, bucketed at account creation with a stable hash (`hash(user_id, experiment_salt)`) |
| Variants and split | A (control) 50%, B 50% |
| Exposure event | `onboarding_step_1_rendered` with the variant attached, logged by the client |
| Estimand | **Intent-to-treat:** the difference in 7-day activation rate between users *assigned* B and users *assigned* A |
| Cross-device use | Assignment follows the user ID, so the same user sees the same copy on every device |

**Watch-out:** if the copy appears *before* signup (landing page or signup form), the copy can change who signs up. Then randomise by device or anonymous ID, and measure from the visit, not from the account.

## 3. Bridge claims (what each metric does and doesn't prove)

| From → to | Assumption | How it fails |
|---|---|---|
| Onboarding completion → understanding | Finishing the steps means the user understood them | Users click through without reading. Check time-on-step and activation. |
| Activation (7 days) → user value | The first key action predicts the user getting real value | Copy pushes the action but no habit forms. Check 28-day retention. |
| Test population → everyone after rollout | Signups during the test look like future signups | A marketing campaign or seasonal spike skews the mix. Compare acquisition channel mix and rerun if it shifts. |

## 4. Metrics

| Role | Metric | Definition | Direction / threshold |
|---|---|---|---|
| **Primary** | 7-day activation | Assigned users who do *[key action]* within 7 days ÷ all assigned users | ≥ +2 pp |
| Diagnostic | Onboarding completion | Users who complete the last step ÷ users exposed | Explains *where* any effect comes from |
| Diagnostic | Step-by-step drop-off | Funnel by step | Shows which line of copy matters |
| Guardrail | 28-day retention | Active in days 22–28 | Can't be worse by more than 1 pp |
| Guardrail | Support contacts in first 14 days | Tickets per user | Can't rise more than 10% relative |
| Guardrail | Unsubscribes and account deletions in 14 days | Rate | Can't be worse |
| Guardrail | Accessibility | Screen-reader and keyboard pass; reading level ≤ grade 8 | Pass/fail **before launch** |
| Data quality | Assignment counts, exposure rate per arm, event-schema version | — | Sample-ratio mismatch (SRM) alarm |

All metrics are defined from the moment of assignment, and the event versions are frozen before launch.

## 5. Design choice

- **Recommended:** a standard two-arm (A/B) test at the user level. Users don't influence each other, it's cheap to reverse, and the effect should be fairly fast.
- **If you have several copy ideas:** test 2 or 3 variants, not more, and correct for multiple comparisons (Holm, or Dunnett against control). Each extra arm needs more traffic.
- **If you want to change the headline and the button text independently:** use a 2×2 factorial design. It answers both questions with the same traffic, as long as the two effects are roughly additive.
- **Long-term holdout:** probably not worth it for copy. The 28-day retention guardrail covers it.

## 6. Sample size

Assumes a two-sided α of 0.05 and 80% power with a 50/50 split. The numbers are **users per arm**.

| Baseline activation | Smallest effect worth detecting | n per arm |
|---|---|---|
| 40% | +3 pp | ~4,200 |
| 40% | **+2 pp** | **~9,500** |
| 40% | +1 pp | ~38,000 |
| 25% | +2 pp | ~7,800 |

**Duration** = max(2 full weeks, 2 × n ÷ daily new signups), **plus** 7 days for activation to accrue and 28 days for the retention guardrail. For example, at 1,500 signups a day you'd enrol for 14 days and make the decision on day 21. The retention guardrail reads out on day 42.

**Peeking:** if anyone will look at results before the end, decide that now. Use a group-sequential design (for example, an O'Brien–Fleming boundary at 50% and 100% of the sample) or always-valid inference. Don't rerun a fixed-horizon significance test every day.

## 7. Integrity, ethics, rollout

- **Before launch:** freeze this plan and pre-register it. Run a synthetic or A/A check if the experimentation platform is new. Confirm the exposure event joins to the activation events. Record any other experiments running on onboarding at the same time.
- **SRM check:** daily chi-square test on assignment counts; alarm at p < 0.001. If it fires, **stop and diagnose** before looking at any effects. Never "reweight and carry on."
- **Copy ethics review:** no fake urgency, no hidden costs, and the copy must not claim more than the product does. Check every locale and translation.
- **Ramp:** 5% of traffic for 24 hours to check that logging works and nothing errors, then 50/50. A kill switch on the feature flag reverts everyone to A.

## 8. Decision rules (agreed before launch)

| Result | Action |
|---|---|
| Lower bound of the confidence interval ≥ +2 pp and all guardrails pass | Ship B |
| Interval includes 0 and its upper bound is below +2 pp | Keep A; the copy change doesn't matter enough |
| Point estimate is positive but the interval is wide | Inconclusive. Redesign or keep A. **Don't extend the test just because it barely missed.** |
| Any guardrail breached | Don't ship, whatever the primary result |

Use subgroup results (platform, locale, acquisition channel) only to generate hypotheses, unless you name the subgroups now.

## 9. After rollout

Name an owner who checks activation and 28-day retention for 6 weeks after full rollout. Expect them to land within the test's confidence interval. If activation drops below the control baseline, or support contacts rise more than 10%, reopen the decision.

---

**Open items you need to fill in:**
1. Your activation event.
2. Baseline rate and daily signups.
3. Whether the copy appears before or after signup.
4. Number of variants.
5. Whether anyone will look at results early.
6. Who owns the ship decision.

Send those and I'll firm up the sizing and duration and produce a filled-in plan file.
