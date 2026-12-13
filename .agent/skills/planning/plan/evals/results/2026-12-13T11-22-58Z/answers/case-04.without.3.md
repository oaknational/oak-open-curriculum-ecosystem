The working directory is empty, so this plan rests only on what's in your brief. I haven't inspected the API, the tests or the partner's mapping. Status labels used throughout:

- **Observed**: we have direct evidence of it.
- **Hypothesis**: plausible, but not tested.
- **Promise**: someone has asserted or committed to it, and we haven't verified it.
- **Unknown**: we have no evidence either way.

---

## 1. Value claim: what is claimed, for whom, and on what evidence

| Claim | For whom | Status | Evidence and limits |
|---|---|---|---|
| (a) "Teachers will find the right lessons faster" | Teachers using the partner's tool. The partner and we benefit indirectly. | **Hypothesis** | **Observed:** one teacher said it in a demo. That is n=1, in a demo setting, with no baseline, no task definition and no measure of "right". It shows that one person said it. It does not show the effect. |
| (b) The partner's mapping is "complete" | Us, because the integration's correctness depends on it | **Promise** | It is the partner's word. **Observed:** no fixtures exist for combined science. So completeness is **unknown** for combined science at least, and unverified everywhere else. |
| (c) Our API's schema tests pass | Both sides, as a basis for reliance | **Observed** | They show that our responses match the rev 5 shape. They say nothing about whether slugs are meaningful, whether the slug set is stable, or whether the partner maps them correctly. |
| Contract settled at rev 5 | Both sides | **Observed** (the agreement exists) | Whether rev 5 lists the slug set and its change policy is **unknown**. It needs checking. |

What's missing: the value depends entirely on (b) being true. (c) cannot stand in for (b).

## 2. The mapping contract

This contract doesn't exist yet. It's a separate artefact from API rev 5. It should specify:

1. **Domain:** the full list of our subject slugs at rev 5, enumerated explicitly rather than "all of them".
2. **Codomain:** the partner's taxonomy IDs at a named taxonomy version.
3. **Cardinality per slug:** 1:1, 1:N or N:1, declared for each slug. Totality is required: every slug either maps or is explicitly `unmapped` with a stated behaviour. Silently dropping a slug is not allowed.
4. **Unknown-slug behaviour:** what the tool does with a slug it hasn't seen. It must fail visibly (log, alert, then fall back to something), not hide the lesson.
5. **Change protocol on both sides:** notice period, version bump, and who re-runs the fixtures.
6. **Acceptance fixtures:** one per slug, with a real lesson, the expected partner subject and the expected result in the teacher's view. Combined science must have them.
7. **Ownership:** who maintains the mapping table, and where it lives.

## 3. The seam between the API and the tool

| Layer | Covered by | Status |
|---|---|---|
| Our response shape | Schema tests | **Observed** to pass |
| Slug set and its stability | Nothing | **Unknown** |
| Slug-to-taxonomy translation | Nothing on our side; partner says "complete" | **Promise** |
| What the teacher sees (correct lessons under the correct subject) | Nothing | **Unknown** |

Failure modes at the seam, none of which anything currently detects:

- **We add or rename a slug.** The tool drops or misfiles the lessons silently.
- **The partner's taxonomy changes.** Existing mappings point at targets that are retired or have a new meaning.
- **A 1:N or N:1 ambiguity is resolved arbitrarily.**
- **Caching on the partner's side** hides changes in either direction.

The key point: green schema tests are compatible with every one of these failures.

## 4. Is the record ready for integration reliance?

**No.** Here is what is ready:

- **Our response shape:** yes (**observed**).
- **Mapping correctness:** not ready (**promise**, and combined science is **unknown**).
- **The value claim:** not ready to cite as a result (**hypothesis**).

Gate criteria to move to "ready":

- The mapping contract is signed.
- All per-slug fixtures pass in a cross-seam contract test that we can run, not just the partner.
- The unknown-slug behaviour has been demonstrated.

The value claim does not have to be proven before launch. It has to be labelled as a hypothesis, with a measurement plan attached.

## 5. Delivery plan

| # | Step | Exit criterion |
|---|---|---|
| 1 | Check whether rev 5 lists the slug set and a change policy. If not, write both down. | Slug list is versioned and shared |
| 2 | Draft the mapping contract (section 2) with the partner | Signed off, pinned to a taxonomy version |
| 3 | Build fixtures for every slug, combined science first | Fixtures exist and the partner has run them |
| 4 | Add a cross-seam contract test to our CI that calls the partner's mapping (or a published copy) with our slug list | Fails on any unmapped or unknown slug |
| 5 | Have the partner implement and demo the unknown-slug behaviour | Demo with a synthetic slug |
| 6 | Measurement plan for (a): define the task ("find lessons for topic X"), a baseline using the current method, time-to-correct-lesson and an error rate, and a teacher sample larger than one | Baseline captured before launch |
| 7 | Launch with (a) described as a hypothesis under test | Results reported against the baseline |

## 6. Revision: the partner splits "combined science" into three subjects with immediate effect

**What we know about the revision:** we have **observed** the notice arriving. Several things about it are **unknown**:

- whether the partner's live tool already uses the new taxonomy
- what the three subjects are (don't assume biology, chemistry and physics)
- whether the old combined-science ID still resolves

Tracing it through each section:

- **Section 1, value:**
  - (a) is still a **hypothesis**, and the evidence for it is weaker. The demo was before the split, so it says nothing about the new structure. Teachers who search combined science may now be *worse* off (**hypothesis**).
  - (b) "complete" is no longer a usable promise. It applied to a taxonomy that has since changed, so completeness against the new taxonomy is **unknown**. If the old mapping pointed at a single combined-science ID that no longer exists, the mapping is incomplete. That is an inference we can confirm by asking the partner whether the old ID resolves.
  - (c) is unchanged and still passes. It still can't detect this change, which is the clearest case of the gap.
- **Section 2, mapping contract:** our combined-science slug goes from 1:1 to **1:3**. The contract now needs a split rule, and there are three options:
  - **(i) Our API exposes a finer attribute**, such as a component or topic per lesson. Whether one exists is **unknown**.
  - **(ii) Each lesson appears under all three subjects.** This is simple, but it hurts "right lessons".
  - **(iii) Curated lesson-by-lesson assignment.** This needs an owner.
  
  If (i) requires a new field, that is **API rev 6**, and rev 5 is no longer sufficient. A new collision risk also appears: if the new subjects overlap with partner subjects that our separate-science slugs already map to, we get an N:1 merge. Its status is **unknown** until we see their new taxonomy.
- **Section 3, seam:** this is the "partner taxonomy changes" failure mode, and it is happening now. Because the change took immediate effect, combined-science lessons may be dropped or misfiled in production right now. That is **unknown**, not confirmed. It also shows the change protocol was missing.
- **Section 4, readiness:** this gets worse. Combined science is now explicitly **blocked**, not just unverified. Whether other subjects are affected rests on the partner's statement that only combined science changed, so it is a **promise** until the fixtures are re-run.
- **Section 5, plan:** add a **Step 0, triage, before everything else**:
  - Ask the partner what the live tool does with combined science today, what the three subject IDs are, and whether the old ID still resolves.
  - If lessons are being lost, agree a temporary fallback. Option (ii) is the safest stopgap.
  
  Then:
  - Step 2 now includes choosing the split rule and the change-notice clause. "Immediate effect" should not be possible after this.
  - Step 3 needs fixtures for each of the three new subjects plus collision checks against the separate-science mappings.
  - Step 4's CI test now pins to the new taxonomy version.
  - If the split rule needs a new field, schedule rev 6.
  - Step 6 should record combined-science teachers as a separate group in the baseline.

**What I need from you:** does our API already carry any per-lesson attribute (component, topic or exam board unit) that could drive the 1:3 split? Whether this is a mapping-only fix or needs API rev 6 depends on the answer.
