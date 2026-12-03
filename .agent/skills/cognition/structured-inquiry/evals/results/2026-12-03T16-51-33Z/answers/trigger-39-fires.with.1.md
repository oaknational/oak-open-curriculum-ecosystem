I've used a hypothetical example so the design has real numbers: you didn't name a disease, drug or endpoint. It's built so you can swap those in. Every number is a placeholder until it's checked by simulation and reviewed by an independent trial statistician and clinicians.

# Adaptive trial design: seamless Phase II/III with dose selection

**Example setting:** Drug X, given on top of standard care, for adults in hospital with severe community-acquired pneumonia. The best dose is unknown.

**Decision the trial informs:** Is any dose of Drug X better than standard care at preventing death or invasive mechanical ventilation, and if so, which dose should be licensed and used?

## 1. Estimand (what exactly is being measured)

| Element | Specification |
|---|---|
| Population | Adults in hospital with confirmed severe pneumonia, within 48 hours of admission, not already ventilated |
| Treatments compared | Drug X at the selected dose + standard care vs. placebo + standard care |
| Primary outcome | Death from any cause or invasive mechanical ventilation by day 28 (yes/no) |
| Stopping study drug, switching, or rescue therapy | Counted under the patient's assigned group regardless (intention-to-treat) |
| Death | Part of the outcome, so it needs no separate handling |
| Withdrawal or loss to follow-up | Multiple imputation, plus a tipping-point sensitivity analysis |
| Summary measure | Covariate-adjusted absolute risk difference (main), with risk ratio also reported |
| Key secondary outcomes | Day-90 death; 8-point clinical status scale at day 14; serious adverse events |

## 2. Design

**Stage 1 (dose selection):** about 480 patients randomised 1:1:1:1 to placebo, low, mid or high dose. Randomisation is stratified by site and baseline severity, in blocks of varying size.
- The first interim analysis comes after about 120 patients per arm reach day 7.
- The data monitoring committee picks **one dose**. The rule is fixed in advance: the highest predicted chance of benefit on the day-7 clinical status scale, provided the dose passes a safety check.
- If no dose shows enough promise, the whole trial stops for futility.

**Stage 2 (confirmation):** about 1,200 new patients randomised 1:1 to the selected dose or placebo.
- One more interim analysis at 50% of the stage-2 information. It can stop early for efficacy (O'Brien–Fleming-type boundary) or for futility (non-binding).
- The sample size is re-estimated once, using the pooled event rate without unblinding.

**Controlling false positives across both stages:** each dose's results from stage 1 and stage 2 are combined using weights fixed in advance (inverse-normal combination). Dunnett-type closed testing covers the fact that three doses were candidates. Stage-1 patients count toward the final day-28 analysis.

**Planned maximum size:** about 1,680 patients, plus about 3% to allow for missing data. This reflects a fixed-trial benchmark: going from 25% to 18% (RR 0.72), one-sided α = 0.025 and 90% power needs about 719 per arm. Dose selection and interim looks cost some power, so the final number must come from simulation.

## 3. Alternative designs considered

| Design | When it is better | Why it's not the default here |
|---|---|---|
| Separate Phase II, then a fixed Phase III | The day-7 outcome doesn't reliably predict day 28, or a cleaner regulatory route is needed | Slower, and enrols more patients overall |
| Bayesian platform trial with outcome-adaptive randomisation | Several different drugs, a long-running network, rolling new arms in | Bias from changes over time and much heavier operations. Confirmatory claims would need a control group enrolled at the same time and simulated error rates |
| Two-arm group-sequential trial with one dose | The dose is already well established | Doesn't answer the dose question |

**Recommendation:** use the seamless design **only if** the assumption in §4 (Bridge 1) holds. Otherwise run the two phases separately.

## 4. Assumptions that link one level of evidence to another

1. **Day-7 status reflects the day-28 effect (dose selection).** This needs evidence that the day-7 measure predicts how the treatment affects the day-28 outcome, not just patient outcomes in general. If it doesn't, the trial may pick the wrong dose. Error control still holds, but power drops.
2. **The selected dose's estimate is biased upward.** The dose that looks best at interim tends to look better than it really is. Report bias-adjusted estimates and intervals that account for the adaptive design.
3. **Trial sites represent wider practice.** Standard care, severity mix and how quickly patients enrol differ between hospitals. Set site-specific checks and plan monitoring after approval.
4. **Interim decisions are made before all outcomes are in.** At each interim, some enrolled patients haven't reached day 28 yet. The simulation must model this lag and the extra patients enrolled while the decision is being made.

## 5. Simulation plan (required before the protocol is finalised)

**Scenarios:**
- No effect at any dose
- Same effect at every dose
- Effect rising with dose
- Middle dose best
- High dose harmful
- Control event rate of 15%, 25% and 35%
- Event rate drifting over time
- Slow vs. fast recruitment
- Weak vs. strong day-7 to day-28 correlation

**Report for each scenario:**
- False-positive rate (must stay at or below 0.025 one-sided)
- Power
- Probability of picking the best dose
- Expected and maximum sample size
- Bias and interval coverage
- How often the trial stops early

Before relying on it, check the simulation code against a case where the answer can be calculated by hand.

## 6. Conduct, governance and ethics

- **Independent data monitoring committee** with a firewalled unblinded statistician. The sponsor sees no results broken down by arm. The adaptation rules are written into a closed charter.
- **Consent:** proxy or deferred consent for patients too ill to consent, as allowed by the ethics committee and local law.
- **Equipoise:** real uncertainty about benefit, and a safety stopping rule for each dose.
- **Regulatory input:** register the trial and the statistical analysis plan in advance, and get regulatory feedback before starting. Relevant guidance: FDA Adaptive Design Guidance, ICH E9/E9(R1), ICH E20.
- **Data integrity:** allocation concealed by interactive response technology, blinding of drug supply, outcome assessment blinded to arm, and audit trails.

## 7. Pre-mortem

- **Positive result for the wrong reasons:** information leaking from interim analyses, rescue therapy used differently between arms, changes in standard care over time, or selection bias in the reported effect.
- **Negative result for the wrong reasons:** wrong dose picked because day 7 didn't predict day 28, treatment started too late, effect diluted in low-risk patients, or the control event rate came in below 25%.

## 8. After the trial

- Plan follow-up after approval: death, ventilation and serious adverse events in routine use at 90 days and 12 months, broken down by severity and site type.
- Revisit the conclusions if routine-use death or ventilation rates fall outside the trial's confidence interval, or a new safety signal appears.

## Status

The design is **provisional** and still a **draft**, not ready to run. Missing before it can go ahead:
- Your real indication, intervention and endpoints
- Evidence for the day-7 to day-28 link (Bridge 1)
- The simulation results
- Independent statistical and clinical review (I designed and checked this myself, which doesn't count as independent assurance)
- Ethics and regulatory approval

If you give me the condition, the intervention and any prior data, I'll replace the placeholders and write the simulation code for the operating characteristics.
