# Lesson-finder integration: from value claim to delivery plan, then the combined-science split

**Before you read:** the working directory is an empty repository. It has no copy of contract revision 5, no partner mapping file, no test results and no plan files. Everything below comes only from the three statements in your brief. Anything I say about what revision 5 or the partner's mapping actually contains is marked **unknown**, because I haven't seen either. I didn't write anything to the repo. Every review step was done by me in this one session, so none of it counts as an independent check.

**Status labels used throughout:**
- **Observed:** something seen or reported directly.
- **Hypothesis:** an unproven claim worth testing.
- **Promise:** an obligation we'd take on if it's adopted; until then it's only proposed.
- **Unknown:** no evidence either way.

---

## 1. The value claim (method: user value)

**What's claimed:** "Teachers will find the right lessons faster." That's really two separate claims: that teachers find the *right* lessons, and that they find them *faster*. Neither has been defined: there's no measure of "right" and no baseline for "faster."

**Who it's for:**

| Group | What they'd get | Status |
|---|---|---|
| Teachers using the partner's tool | Lessons that fit their subject, found inside the tool they already use | Hypothesis |
| The partner's tool (a software consumer) | A stable set of our subject slugs and lesson data that it can map onto its own subjects | A promise, once we adopt the contract |
| Us (the API owner) | Our lessons reach teachers through the partner | Hypothesis |

**The evidence:** one teacher said so during a demo. That they said it is **observed**. Whether it's true is a **hypothesis** with almost no support:
- It's a single person.
- A demo is a setting likely to bias the answer.
- No task was defined, nothing was timed and there was no comparison.

It can't be cited as a research finding.

**Six separate claims that must not stand in for each other:**
1. Our schema tests pass. Reported by you, so **observed**, but I haven't seen the test run or which revision it ran against.
2. The mapping keeps each subject's meaning. **Unknown.**
3. Teachers can use the tool to find lessons. **Unknown.**
4. Teachers find the *right* lessons. **Unknown.**
5. They find them faster. **Hypothesis**, never measured.
6. The integration is the cause. **Hypothesis.**

**What we control:** only the API's guarantees. The mapping, the teacher interface and the outcome for teachers belong to the partner, or to nobody. So we can **promise** what the API does, and only **hypothesise** that teachers benefit.

**Cases where the integration could make things worse:**
- A teacher whose subject is unmapped sees no lessons. They may conclude we have none, which is worse than not having the integration at all. Combined science is the obvious candidate.

**Research that would settle it:** measure time to the first lesson a teacher judges relevant, for a defined task, before and after the integration, using the current way of searching as the baseline. That needs a proper study design. I haven't invented sample sizes or targets. Whether to fund this study is your decision.

## 2. The mapping contract (method: specification, writing the contract)

**What's being specified:** the mapping from our subject slugs to the partner's subjects. I've written it as a **proposed** contract. Neither side has adopted it.

**The case that should work:** a slug in revision 5 maps to exactly one partner subject. A teacher picks that subject in the partner's tool and sees our lessons for it.

**Cases that test the contract:**
- Combined science.
- A slug added after the mapping was built.
- A partner subject with no equivalent in our list.
- Slugs that differ only by tier or key stage.
- A retired slug.
- A slug the partner's tool doesn't recognise.

| ID | Who | Obligation (proposed) |
|---|---|---|
| M1 | Us | Publish the full list of subject slugs at each contract revision. **Unknown** whether revision 5 already does this. |
| M2 | Us | A published slug never changes meaning within a revision. Renaming, splitting or merging a slug requires a new revision and a notice period (the length is yours to set). |
| M3 | Partner | Every listed slug is either mapped, with a stated cardinality (one-to-one, one-to-many or many-to-one), or explicitly marked unmapped with a stated behaviour. Nothing is dropped silently. |
| M4 | Partner | For a one-to-many mapping, state how individual lessons are assigned to the target subjects. |
| M5 | Partner | An unrecognised slug triggers a stated fallback and is logged. It must not crash the tool or hide lessons. |
| M6 | Both | The mapping records which contract revision and which partner taxonomy version it was built against. |
| M7 | Both | "Complete" means every slug on the M1 list is covered at a stated revision, with a test case for each slug, including combined science. "Correct" means a curriculum reviewer has signed those test cases off. |
| M8 | Partner | Give notice before changing its own taxonomy. |

**Left to the partner:** labels, ordering, the interface and ranking.

**Not something anyone may rely on:** that any particular lesson is the "right" one.

**Open unknowns and how to handle each:**
- *How combined science is mapped:* **blocks** any reliance on that subject until there's an investigation with a fixed scope and the test cases it produces.
- *Which partner taxonomy version the mapping was built against:* **blocks** until stated.

**Evidence plan:**
- **Coverage test:** runs automatically in CI and checks that every slug on the list has a mapping entry.
- **Meaning test cases:** a list of expected partner subject(s) for each slug, written by a curriculum reviewer. It must not be copied from the partner's own mapping table, or the test would only check the mapping against itself.
- **Partner tests:** the same test cases run against the partner's actual mapping file at a stated version.

## 3. The seam between the API and the tool (method: specification, checking that two sides fit)

- **The two sides:** our API at revision 5, which produces the slugs, and the partner's mapping, which consumes them. The mapping's version is **unknown**, and that's a finding in itself.
- **The relationship:** the tool depends on our slugs and translates them into its own subjects.
- **What the partner's tool relies on:** showing our lessons under the right partner subject.

**What we guarantee:** the response shape. That's backed by the schema tests, if they ran against revision 5.

**What the partner assumes:** nothing has been written down. The only statement is "complete," and that word has no definition. A side that says nothing is a gap, not an agreement.

**Does the fit hold?**
- For the shape of the data: **yes, provided** the schema tests ran against revision 5.
- For the meaning of each subject: **can't be decided** from what we have.

**Cases where both sides are individually valid but the pair fails:**

| ID | What happens | Outcome |
|---|---|---|
| CX1 | A schema-valid slug has no mapping entry, so its lessons disappear without any error. | Not tested |
| CX2 | Combined science is modelled differently on each side, so its lessons are filed wrongly or dropped. | Not tested |
| CX3 | We add a new slug. Our schema tests still pass, but the partner's mapping is now out of date. | Not tested |
| CX4 | The partner changes its taxonomy and we aren't told. | Not tested |
| CX5 | A many-to-one mapping merges slugs that differ by tier or key stage, so that distinction is lost. | Not tested |
| CX6 | The partner caches our slug list and keeps using an old copy. | Not tested |

**Gaps handed back to each side:**
- To us: M1 and M2.
- To the partner: M3–M6 and M8, plus a mapping file with a version.

## 4. Readiness for integration (method: specification, judging readiness)

- **What I judged:** the proposed contract above, together with revision 5 and the evidence you described.
- **For what use:** the partner's tool relying on the mapping in front of teachers.
- **Who decides:** whoever owns our API and the partner's integration lead, jointly. I don't know who those people are.
- **Independence:** none; this is the same session that wrote the contract.

**What I found:**
- **The schema tests are being overread.** "Schema tests pass" is being offered as evidence for the integration, but it only shows the data has the right shape.
- **"Complete" is stated as a fact but is only an assertion.** It has no definition and no test cases behind it.
- **Evidence is missing** for combined science and for any check that subjects keep their meaning.
- **Things are still unknown:** the partner's taxonomy version and the actual contents of revision 5.
- **Nobody has adopted the contract.** It's only proposed, so neither side can be held to it.
- **One note, not a blocker:** the value claim isn't needed for the integration to be ready, but it must not be stated as a result.

**Verdict: not ready for integration.** It is ready for discussion.

**What would clear it:**
- Both sides adopt M1–M8.
- The coverage test and the curriculum test cases pass against a named version of the partner's mapping.
- Counterexamples CX1–CX6 have each been tested.

**Re-judge whenever** either side's revision changes.

## 5. Delivery plan (method: plan)

This is a **draft**; it doesn't govern any work until you approve it. There's no plan-file setup in this repo to save it into, so it's here only.

- **Goal:** teachers see our lessons under the correct partner subject, with no lessons silently missing.
- **Why this should work:** the main risk is lessons vanishing at the seam, and the contract plus the test cases close that gap.

**Order of work:**
1. Both sides adopt the mapping contract (M1–M8).
2. Confirm or add the published slug list (M1).
3. The partner provides its mapping file with a version.
4. A curriculum reviewer writes the expected-result test cases, including combined science.
5. Coverage and test-case checks run in CI.
6. Repeat the seam analysis, then the readiness check.
7. Pilot release.
8. Separately, if you choose to fund it, design the value study from section 1.

**Acceptance criteria, each with how it's proven:**

| ID | Criterion | How it's proven |
|---|---|---|
| AC1 | Every listed slug at revision 5 is mapped or explicitly marked unmapped | Repo test: the coverage test |
| AC2 | Every curriculum test case passes against the named version of the partner's mapping | Repo test if the file is in our repo; otherwise checked and recorded by the partner's integration lead |
| AC3 | An unknown slug triggers the agreed fallback in the partner's staging environment | Checked and recorded by the partner |
| AC4 | A route for change notices has been agreed | Checked and recorded by you |

The value claim is deliberately **not** an acceptance criterion. It stays an outcome hypothesis.

**Out of scope:** how the partner ranks lessons, and its interface.

## 6. The revision: the partner splits combined science into three subjects, with immediate effect

**The revision's own status:** the partner has **announced** it. Whether their live tool already reflects it is **unknown**. The change has taken effect *before* any of our records were revised.

| Section | What changes |
|---|---|
| Value | A new case where teachers could be worse off: a combined-science teacher teaches one course, but may now have to search three subjects, or may find our lessons missing. That's a **hypothesis**, not observed. The headline claim was already unsupported. It now has a specific possible failure case. |
| Contract | The changed fact is the partner's set of target subjects. The slug strings may look the same, but the meaning changes from one-to-one to one-to-many (M4). The **unknown** that now matters most: does revision 5 say which of the three subjects each combined-science lesson belongs to? If not, there are three options, and the choice belongs to the owners: (i) map to all three subjects, so teachers see lessons from the other two; (ii) the partner assigns each lesson by hand; (iii) we add a per-lesson field, which would mean a revision 6 of our contract. **Unknown:** whether some of our lessons cover more than one of the three. "Complete" is now **out of date**: it described the taxonomy before the split. |
| Seam | Reopened, because one side's revision changed. Counterexample CX2 is now **likely**, though not observed: if the live tool has already split while the mapping still points to the old combined-science subject, our lessons could be missing for teachers right now. Counterexample CX4 has now actually occurred. M8 was never adopted, so we can't claim the partner broke an agreement. This only shows why the partner should owe us notice. |
| Readiness | The earlier verdict covered the record before the split and says nothing about the new one. The new verdict is still **not ready**. Added findings: how combined-science lessons are split between the three subjects is unknown, and there are no transition rules (does the partner's old subject ID still work as an alias, or is it gone?). Our schema tests **still pass**. That shows they never measured how well the two sides fit. |
| Plan | **New first step:** the partner checks whether its live tool is currently dropping our combined-science lessons, and records the result. **Two decisions you need to make now:** the interim behaviour (hide combined science from the integration, or map it to all three subjects with a label), and whether to start a revision 6 of our contract. The combined-science test cases now need to cover three target subjects. AC2 is amended to match. The plan is still a draft and isn't approved. |

## Decisions that are yours
1. Who holds acceptance authority on each side.
2. The notice period for M2 and M8.
3. The interim handling of combined science.
4. Whether to start a revision 6 of our contract.
5. Whether to fund the value study.
