The working directory is empty, so everything below comes from your brief. I use four status labels and only upgrade one when there's new evidence:

- **Observed**: we have seen it directly.
- **Hypothesis**: plausible but untested.
- **Promise**: someone has said it's true, but we haven't verified it.
- **Unknown**: no evidence either way.

---

## 1. Value claim: what is claimed, for whom, and on what evidence

| Claim | Who benefits | Status | Why |
|---|---|---|---|
| "Teachers will find the right lessons faster" | Teachers using the partner's tool | **Hypothesis** | Nobody has measured it. There is no baseline time and no definition of "right lesson." |
| One teacher said this in a demo | n/a | **Observed** | It happened. It is one anecdote under demo conditions, not evidence that the claim is true. |
| Partner gains coverage; we gain reach | Partner, us | **Hypothesis** (unstated) | Implied by the integration but never said out loud. Worth naming so it doesn't drive decisions unnoticed. |

The value claim depends on the mapping. If a lesson's slug doesn't map, or maps to the wrong subject, the teacher may never see it, and may never know it was missing. "Faster" is worthless if "right" fails. So the claim can't be stronger than the mapping and the seam allow.

**To test it:** record the current time-to-find and the hit rate for a fixed set of lesson-finding tasks before launch, then repeat after launch. Until then, nobody should write this claim into anything a customer reads.

## 2. Mapping contract (our slug → partner taxonomy)

The partner says the mapping is "complete." That is a **promise**. For combined science there are no fixtures, so its behaviour is **unknown**.

The contract should state:

1. **Domain.** Every subject slug the API publishes at revision 5. We should provide this list as a versioned artefact, not leave the partner to infer it.
2. **Totality.** Every slug has a mapping, or an explicit `unmapped` decision with defined behaviour. Silently dropping lessons is not allowed.
3. **Cardinality per slug.** Each slug is declared 1:1, 1:N or N:1. Each 1:N needs a written rule for deciding which partner subject a lesson goes to.
4. **Versions on both sides.** Each mapping is tied to our API revision and the partner's taxonomy version. If either changes, the mapping must be re-validated.
5. **Fixtures.** At least one fixture per slug, with a lesson payload and the expected partner subject. Combined science must have one. "Complete" counts as observed only when every fixture passes.
6. **Unknown slugs.** If we add a slug the partner hasn't seen, the tool has to do something visible: show it as unmapped and log it. It must not drop it.

## 3. The seam between our API and the partner's tool

| Layer | What we know | Status |
|---|---|---|
| Response shape (rev 5) | Schema tests pass | **Observed** |
| Slug values are stable and come from a published list | Covered by the contract text, not by tests | **Promise** (ours) |
| Partner maps every slug correctly | Partner says "complete" | **Promise** (theirs) |
| Combined science handling | No fixtures | **Unknown** |
| What the tool does with an unmapped slug | Not specified | **Unknown** |
| Whether teachers see the right lessons | Not measured | **Hypothesis** |

Passing schema tests means the payload has the right shape. They don't check whether the slug values mean what the partner thinks they mean, or what the partner's tool does with them. Every failure that would hurt teachers sits on the partner's side, where we currently have no tests. **The fix is consumer-driven contract tests:** the partner's fixtures, run against our API's actual output, in both their CI and ours.

## 4. Is the record ready for integration reliance?

**No.** Of the four inputs:
- Only one is observed (schema tests), and it doesn't cover the risk.
- One is a promise (mapping complete).
- One has an unknown gap (combined science).
- The headline value is a hypothesis.

**Conditions for readiness:**
- A slug-domain artefact is published for rev 5.
- The partner's fixtures cover 100% of slugs, including combined science, and pass against our real responses.
- Unmapped-slug behaviour is specified and tested.
- A baseline measurement for the value claim has been taken (needed to evaluate the claim, not to ship).

## 5. Delivery plan

| # | Step | Owner | Exit criterion |
|---|---|---|---|
| 1 | Publish the rev 5 slug list as a versioned artefact | Us | Partner confirms they received it |
| 2 | Partner supplies the mapping table and one fixture per slug | Partner | Fixture count equals slug count |
| 3 | Consumer-driven contract tests running in both CIs | Both | Green against real API output, not mocks |
| 4 | Specify and test unmapped/unknown-slug behaviour | Partner (we review) | Test shows a visible "unmapped" state and a log entry |
| 5 | Baseline study of teacher time-to-find and hit rate | Us | Numbers recorded before launch |
| 6 | Pilot with a small group of teachers; monitor unmapped rate and zero-result searches | Both | Unmapped rate is 0, or every unmapped slug has a known reason |
| 7 | Re-measure, then decide whether the value claim is supported | Us | Claim upgraded or dropped based on data |

---

## Revision: partner splits "combined science" into three subjects, effective immediately

**New evidence:** the partner has announced the split. That the split was announced is **observed**. Whether it's already live in their tool is **unknown**: "with immediate effect" is their statement, and we haven't checked their tool.

**Assumption I'm flagging:** I'm assuming our API has a single combined-science slug and no field saying which science each lesson covers. If it does have such a field, the impact is much smaller. Check this first.

### Trace through each section

**§1 Value.**
- The claim is still a **hypothesis**, but it is now at specific risk for combined-science teachers.
- Those teachers are the group most likely to get wrong or missing results, and the baseline study must include them as their own segment.
- The demo anecdote is still observed and still weak. It may not even involve a combined-science teacher (**unknown**).

**§2 Mapping contract.**
- The "complete" promise was made against the old taxonomy, so it no longer covers combined science. There is now no claim at all for that slug. Its status stays **unknown**, but there's a strong reason to expect a gap.
- The slug moves from 1:1 to **1:N (one slug, three subjects)**. Cardinality rule 3 requires a decision rule. There are three options:
  - **(i) Map to all three subjects.** No lessons go missing, but teachers get irrelevant results, so "right lessons" fails.
  - **(ii) Map to one subject.** Lessons for the other two disappear without anyone noticing.
  - **(iii) Route by lesson-level data.** This needs lesson-level component data, which our API may not expose (**unknown**).
- Contract item 4 (taxonomy versioning) is no longer optional: this event is exactly the case it exists for.

**§3 Seam.**
- Schema tests still pass (**observed**, unchanged). They will stay green while combined science breaks, which is the concrete case of the gap identified in §3.
- If the partner's split is already live, their tool may be dropping or misfiling combined-science lessons **right now**. That is unknown, but it can be checked, and it's the first thing to ask.

**§4 Readiness.**
- Downgraded. Before, combined science was "unverified." Now it is "known to need a mapping decision that doesn't exist yet."
- Rev 5 itself hasn't changed. But if option (iii) is chosen, we have to reopen the settled contract and agree a rev 6. Rev 5's "settled" status holds only if (i), (ii) or descoping is chosen.

**§5 Plan changes.**
- **New step 0 (today):** ask the partner what their live tool currently does with `combined-science`, and whether the split is deployed. That turns an unknown into an observation.
- **New step 0b:** check whether our lesson data contains component information for combined science. This determines whether option (iii) is possible.
- **Step 2:** the fixtures must now target the new taxonomy version, with combined-science fixtures for each of the three subjects.
- **Step 4:** the unmapped-slug behaviour becomes the interim fallback for combined science.
- **Step 5:** the baseline study segments combined-science teachers separately.
- **New contract clause:** the partner gives advance notice of taxonomy changes, and both sides re-run the fixtures. "Immediate effect" with no notice should be called out as a failure of the process, not just of this one subject.

**My recommendation:**
- Explicitly leave combined science out of the first release. The tool should show it visibly as "mapping pending," not drop it silently.
- Ship the other subjects once their fixtures pass.
- Decide between rev 6 (adding lesson-level component data, option iii) and partner-side option (i), based on what step 0b finds.

This keeps the value claim testable for the subjects that are actually mapped, and stops a hypothesis from being presented as delivered for the subject where we already know it's at risk.
