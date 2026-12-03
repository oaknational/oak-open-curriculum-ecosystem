The request didn't name a concern and the working directory is empty, so I picked one to work through: **clinicians override most drug-interaction alerts in a hospital e-prescribing system, and a patient was harmed after one of those overrides.** This is the framing step only. All four frames below came from me in one sitting, so they share my assumptions and are not independent views. Give me your own concern and I'll rerun it.

**Inquiry IDs (provisional):** `inq-prov-001` rev 0 · profiles: digital service + investigation · missing: decision owner, authority, real data

---

## 1. The four frames

| | **Entity** (`B-ENT`) | **Process** (`B-PROC`) | **Experience** (`B-EXP`) | **Power** (`B-POW`) |
|---|---|---|---|---|
| **What the problem is** | Faulty parts: rules that fire too often, wrong thresholds, gaps in the drug database, poor screen design | The alert fires at the wrong step or the wrong time in the medication-order workflow | Clinicians have stopped trusting the alerts and see overriding as skilled judgment | Who owns the alert rules, who pays when harm occurs, and who is allowed to remove a rule |
| **Unit of analysis** | One alert rule | One medication order, from prescription to pharmacist to nurse | One clinician at the moment of the alert | The governance system: vendor, safety committee, management, frontline staff |
| **Cause it assumes** | Rules that are rarely right create noise, and noise leads to overrides | The alert arrives after the decision is already made, and staff assume someone later will catch problems | Repeated false alarms teach clinicians to ignore alerts | Fear of liability makes it easy to add rules and hard to remove them. Productivity targets punish slowing down. Junior staff can't push back. |
| **Intervention it suggests** | Tune, tier or retire rules | Move the check earlier and redesign handoffs | Co-design the alerts, show reasons, feed outcomes back to clinicians | Give someone clear authority to retire rules, reassign liability, change the metrics |
| **Typical mistake** | The override rate falls but harm stays the same | Faster flow, while the meaning of the alert is ignored | Treating every override as good judgment, and treating what people say about themselves as the actual cause | Calling everything politics, which can't be tested unless pinned to specific checks |
| **What it misses** | Timing, people, governance | What the alert means, who has authority | Base rates, how the system is structured | Specific technical defects |

All four meet the bar for being separate frames. Each one defines the phenomenon differently and points to a different fix.

## 2. Observations that tell the frames apart

These are ranked by how well they discriminate and how cheap they are to get.

| # | Observation | ENT predicts | PROC predicts | EXP predicts | POW predicts |
|---|---|---|---|---|---|
| 1 | **Override rate vs. how often each rule is right (its precision)** | Strong negative link. A small number of noisy rules account for most overrides. | Weak link. Where the alert fires matters more than its content. | Override rate follows each clinician's history of false alarms more than the rule's precision. | High override rates even for precise rules where time pressure is high. |
| 2 | **Same rule, fired at different workflow steps** (natural experiment across order sets) | No difference | **Large difference.** Alerts that fire after the order is committed get overridden far more. | Small difference | No difference |
| 3 | **Same rule set, different roles and units** | Little variation | Variation follows how each unit's workflow is designed | Variation follows tenure and past bad experiences | **Variation follows hierarchy and productivity pressure** (residents vs. attendings, locum staff) |
| 4 | **Time spent on the alert before override** compared with interview claims | n/a | Overrides under 1 second at the commit step | **Clinicians say they read alerts, logs say they don't.** This would show "judgment" is a story told afterwards. | n/a |
| 5 | **Rule-change history**: additions vs. retirements, and who triggered each | Retiring noisy rules lowers overrides on the remaining ones | n/a | Trust recovers slowly after retirements | **A one-way ratchet:** rules get added after incidents, are almost never removed, and the committee lacks authority to remove them |
| 6 | **Chart review of whether overrides were appropriate** | Most were appropriate, so the alert was wrong | Inappropriate overrides cluster at handoffs | Most were appropriate | Inappropriate overrides cluster under time or hierarchy pressure |
| 7 | **Pharmacist intervention rate on overridden orders** | n/a | **The key test.** If pharmacists usually catch these, the harm in this case came from a handoff failure. | n/a | Pharmacists are understaffed or lack authority to stop orders |

Observations 1, 2, 3, 5 and 7 can come from existing logs and records, so they are cheap. Observations 4 and 6 need interviews or clinical review, which costs more.

## 3. Translating between frames (crosswalks)

- **ENT ↔ PROC, roughly two-way:** a "rule" in one frame is "a check at a step" in the other. Translating from ENT to PROC loses timing and position.
- **PROC → EXP, partial:** time spent on an alert does not equal attention or meaning, so log measures don't capture trust.
- **EXP → POW, partial and one-way:** one person's distrust doesn't add up to a structural cause. Going the other way, from structure down to an individual, can't be worked out.
- **ENT → POW, not possible:** "this rule exists" says nothing about who had the authority to add it and who didn't have the authority to remove it. Only governance records (observation 5) close this gap.

## 4. Jumps between levels (bridge claims)

- **One incident → a pattern across the system:** a single harm event can't tell the frames apart. Every frame can tell a convincing story about it. Use rates, not the anecdote.
- **Override rate → patient harm:** the override rate is a proxy. Harm is rare and delayed, so lowering overrides (what ENT aims for) could leave harm unchanged. This fails if inappropriate overrides are a small, separate subset of all overrides.
- **Individual fatigue → fatigue across the workforce:** this only holds if fatigue is spread widely. If it's concentrated in a few people, the averages mislead.

## 5. Challenge

- **Missing perspective:** none of the four frames looks from the patient's side, for example patients on many medicines or patients with unusual drug metabolism. A fifth frame on how harm is distributed across patients belongs on the list of gaps.
- **Hardest frames for a hospital team to accept:** POW, because it points at governance, and EXP in its strong form, which says the overrides are mostly correct and the system is the thing that's wrong.
- **Overlap:** EXP and POW could blur together. Observations 3 and 5 keep them apart, so they stay as separate frames.

## Status: `provisional`

**Allowed:** using the table above to plan evidence-gathering.

**Not allowed:** choosing an intervention. No data has been seen yet, and the frames all came from one context.

**Next step:** a plan for gathering evidence, running the four frames as separate branches so they don't anchor each other. Start with the cheap log and records checks (1, 2, 3, 5, 7), then do interviews and chart review (4, 6) only for questions that are still open.

**Reopen if:** the real concern isn't about alerts, or the person who owns the decision rules some interventions out of scope (for example, governance changes).
