I couldn't find the hypotheses in this conversation or the working directory (it's empty), so this plan isn't tied to specific hypotheses yet. It sets out the six evidence streams, how they depend on each other, and in what order to run them. Each "Weakened if" entry needs your actual H1…Hn to become a specific prediction.

**Status: `provisional`.** The plan can't yet tell your hypotheses apart because I don't know the discriminating predictions.

## Coverage map

| Function | Evidence stream | What it can establish | Typical way it goes wrong | Weakened if… |
|---|---|---|---|---|
| **Measurement** | M1: map each concept to how it will be measured, and test those measures with cognitive interviews or expert review. M2: check reliability and whether the measures work the same way across subgroups. M3: check where existing administrative, log or telemetry data comes from and how good it is. | Whether the outcomes actually capture what the hypotheses claim | A convenient stand-in measure replaces the real thing; data recording changes over time | Measures are unreliable, or behave differently across groups |
| **Mechanism** | K1: trace the process step by step, through interviews or observation of how the effect happens. K2: measure the intermediate steps and check whether bigger exposure gives bigger effects. K3: confirm that consequences the mechanism requires actually occur. | *How* the effect comes about, and what it depends on | Telling a plausible story after the fact; cherry-picking cases | The intermediate steps don't move, or move in the wrong order |
| **Causality** | C1: a randomised experiment where it is ethical and feasible. Otherwise C2: a natural-experiment design (before/after comparison against a control group, comparison at an eligibility threshold, or a constructed comparison group), with checks that should show no effect. | Whether the intervention *causes* the outcome, and by how much | Confounding, selection, spillover between groups, effects from mere novelty | The effect estimate is null or reversed, or the "no effect" checks fail |
| **Meaning** | S1: interpretive interviews and focus groups with affected people. S2: sessions where participants help interpret the findings. S3: document and discourse analysis. | Whether the outcome matters, and in what sense, to the people affected | The researcher's framing gets imposed on participants. Judge this by credibility and transferability, not falsifiability. | People affected judge the measured "benefit" as irrelevant or harmful |
| **Feasibility** | F1: an implementation pilot that tracks fidelity, cost, capacity and staff burden. F2: operational probes, such as a dry run or shadow mode, with an estimate of cost at scale. | Whether the intervention can be delivered as designed, at scale, within constraints | The pilot works because of its champions or because people know they are being watched | Fidelity or cost breaks down beyond pilot conditions |
| **Distributional risk** | D1: subgroup analysis specified in advance, using C1/C2 data and sized to detect subgroup differences. D2: a harms and adverse-event register. D3: an equity review with representatives of the most exposed groups. | Who gains, who loses, and whether the average hides harm to particular groups | Too few people per subgroup to detect differences; an average that masks harm | A defined group shows harm beyond the threshold you set |

## Where streams are not independent
- **Measurement comes first.** C, K and D all inherit M's measures. If M fails, their results can't be interpreted, so M must not be counted as corroborating them.
- **D1 reuses C's data.** Agreement between C and D is one dataset analysed twice, not two confirmations. D2 and D3 are the independent checks on harm.
- **K2 and C often share data.** K1 and K3 are needed so the mechanism has its own support.
- **S1 runs before anyone sees C's results.** Otherwise interviewees and interpreters are anchored on the effect estimate.
- **F's pilot site is not a random sample.** It needs an explicit argument for why results will hold elsewhere.

## Assumptions that carry results to a different scale
Each of these must be tested or explicitly flagged as uncertain:
1. Results from the sample hold for the target population.
2. Results under pilot conditions hold at scale.
3. A short-term measured signal predicts the long-term outcome.
4. Effects on individuals add up to effects on the system, with no spillover, crowding out or feedback.

## Sequence
1. **Phase 0:** M1–M3 and S1, run in parallel and kept separate.
2. **Phase 1:** K1, F1 and F2. Proceed only if M is valid.
3. **Phase 2:** C1 or C2. Hand the detailed design to the experimental-design stage, or the product-experiment stage if this is an online A/B-style test.
4. **Phase 3:** D1 on C's data. D2 and D3 run continuously from Phase 1.
5. **Then:** reconcile all streams, with their disagreements kept visible rather than averaged away.

## Stop and escalate conditions
- **Stop:** measures fail validity or invariance checks; harm crosses a set threshold in any group; fidelity is not achievable.
- **Escalate to an independent audit:** causal and mechanism evidence conflict and can't be reconciled; the meaning work rejects the chosen outcome.

## To finish the plan, please send:
1. The hypotheses (H1…Hn) and their rivals.
2. The decision this evidence feeds, and who owns it.
3. The population or system, and the intervention.
4. Budget, time horizon, and any ethics or privacy constraints.

With those, I'll attach a discriminating prediction to each hypothesis for each stream, cut streams that can't change the decision, and mark the plan validated.
