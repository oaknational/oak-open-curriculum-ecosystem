# Lesson-finder integration: from the value claim to a delivery plan, then the taxonomy split

I applied the methods in order: user-value, then specification (write, connect, assess, each run separately), then plan. The working directory is an empty git repository. The plan-node schema, templates and directives the plan method expects aren't there, so nothing below is written to disk or checked against a schema. The plan is an unratified sketch.

**Status labels used throughout:**
- **Observed:** something seen happen, with its scope.
- **Hypothesis:** a claim that needs investigating.
- **Promise:** a party's statement about their own work, not yet checked.
- **Unknown:** missing, with how it should be handled.

---

## 1. User value: what is claimed, for whom, on what evidence

**Who is involved**
- **Teachers** use the partner's tool.
- **The partner's tool** consumes our API.
- **We** provide the API.
- **Combined-science teachers** are the group with no evidence for them at all.

| ID | Claim | Kind | Status and evidence |
|---|---|---|---|
| V1 | "Teachers will find the right lessons faster" | An outcome claim: that use of the tool causes the benefit | **Hypothesis.** One teacher said so in a demo. That observes a statement, not a speed. There is no baseline. "Right" and "faster" are undefined. A demo is not real use. One remark is not how often anything happens. |
| N1 | A teacher planning a lesson needs to find our lessons that match their subject, in the taxonomy they work in | Need | **Hypothesis.** No research is cited. |
| C1 | The API serves lessons labelled with subject slugs, as contract rev 5 defines | Capability | **Promise** (the adopted contract). Shape conformance is **observed** through the schema tests. |
| C2 | The partner's tool shows our lessons under the right subjects in its taxonomy | Capability | **Promise** ("complete", their word). It has not been observed for any subject. Combined science has no fixtures at all. |

**The chain behind V1.** V1 holds only if every link holds:
1. The API's responses are correct.
2. The mapping keeps the meaning of each slug.
3. Teachers see the right lessons under the right subject.
4. They then find lessons faster.

Only link 1 has any evidence, and only for shape. Other things could explain the demo remark: the demo was curated, novelty, or that teacher's familiarity. One thing would defeat V1: a mapping that files lessons under the wrong subject. That would make finding lessons slower, not faster.

**Our bounded commitment.** We are responsible for correct, stable slugs under rev 5. We don't control how fast teachers find lessons.

**Next research (not delivery acceptance):**
- Define "right lesson" and "time to a relevant lesson".
- Compare the tool against teachers' current route.
- Deliberately include combined-science teachers.

The study design belongs to a separate inquiry. I haven't set a sample size or a success threshold.

---

## 2. Specification, write mode: the mapping contract SM-1, rev 1, proposed

**What it covers.** How our subject slugs (API rev 5) correspond to the partner's taxonomy, and how each lesson appears in the tool.

**Authority**
- We own our slugs and what they mean.
- The partner owns its taxonomy and its mapping table.
- Who owns SM-1 itself is **unknown**. This blocks: the two owners must agree it.

**Successful case.** For a single-subject slug, the lessons the partner shows under the mapped subject equal the set the API returns for that slug, at the stated versions.

**Adverse cases**
- A combined-science lesson.
- A slug the partner's mapping doesn't list.
- A lesson tagged with more than one subject.
- A slug that has been deprecated.
- A change to the partner's taxonomy.
- The partner caching an old mapping.

**Obligations**

| ID | Under these conditions, the responsible party must… | Failure behaviour | Status |
|---|---|---|---|
| M1 | Under rev 5, **we** must publish the full set of slugs and what each one covers, and keep them stable within the revision | Give notice before adding a slug | **Unknown** whether rev 5 already says this. Check rev 5 (bounded check). If it doesn't, the obligation goes back to the API's own record. |
| M2 | For every published slug, **the partner** must declare either "maps to" one or more partner subjects (saying how many), or "deliberately unmapped" with defined display behaviour. This is what "complete" will mean. | — | **Promise**, not evidenced |
| M3 | **The partner** must keep meaning: lessons under partner subject X fall within X. Any loss of detail must be declared. | — | **Promise**, not evidenced |
| M4 | When a slug arrives that isn't in the mapping, **the partner** must not drop or misfile it silently | Show it as unmapped and report it | Not yet agreed |
| M5 | **Both sides** must version the mapping, pinned to an API revision and a partner taxonomy version | — | Not yet agreed |
| M6 | **Both sides** must give notice of changes to slugs or taxonomy, with a lead time | — | Not yet agreed. The lead time is an owner decision. |

**Evidence plan.** Meaning-preservation needs fixtures that can tell right from wrong mappings, plus review by subject experts. The expected values must come from our curriculum subject leads, never from the partner's own mapping table.

**Unknowns and how each is treated**
- **U1, combined-science mapping behaviour:** blocks reliance for combined science.
- **U2, what "complete" means:** bounded check. Request the partner's mapping table.
- **U3, who owns SM-1:** blocks.
- **U4, whether our slug set includes combined science as its own slug, or tags those lessons as biology, chemistry and physics:** bounded check. Read rev 5.

---

## 3. Specification, connect mode: the API-to-tool seam (SEAM-1)

**The relation.** The partner's tool transforms our slugs into its taxonomy and depends on our API to do so. The endpoints are API rev 5 and SM-1 rev 1. The partner's taxonomy version is **unknown**.

**What the partner's side has not written down.** The partner has no written statement of what its tool assumes. For example:
- one slug per lesson?
- a closed set of slugs?
- how slug strings are normalised?

That silence is a finding. I haven't filled it in by guessing.

**Composition test**
- The schema tests show our responses have a **valid shape**. That is all they show. They say nothing about meaning, and they never touch the partner's side.
- Whether our guarantees meet the partner's assumptions **can't be decided**, because the assumptions aren't stated.

**Counterexamples: each side is valid on its own, but the pair fails**
1. A combined-science lesson passes the schema, but the partner files it under a generic "Science" subject or drops it. The shape is kept; the meaning is lost.
2. We add a slug under rev 5. The partner's "complete" mapping, built against the old set, is now incomplete.
3. A lesson has several subjects, and the partner takes only the first.
4. The partner built its mapping against an API revision we can't identify, so the two versions never actually met.
5. The partner caches an old mapping.

**Outcome.** The seam is **undecidable from the supplied material**. Counterexample 1 is unguarded.

**What goes back to each side**
- **Partner:** a written mapping table at a named taxonomy version, plus its behaviour for unmapped slugs.
- **Us:** confirm M1 against rev 5.

---

## 4. Specification, assess mode: is SM-1 rev 1 plus SEAM-1 ready to rely on?

**Scope of this assessment**
- **What is relied on:** the partner's tool presenting our lessons to teachers in production.
- **Who can accept:** our product owner and the partner's owner. These are roles; I don't have names.
- **Independence:** **same-context review.** I wrote what I'm assessing.

| # | Class | Finding |
|---|---|---|
| F1 | False assurance | "Schema tests pass" offered as integration evidence. It shows shape only. |
| F2 | Misclassified claim | "Mapping is complete" is a promise written as a fact. "Complete" is undefined. |
| F3 | Missing evidence | There are no meaning fixtures for any subject, and none at all for combined science. |
| F4 | Unknown with no settled treatment | Combined-science behaviour (U1). |
| F5 | Readiness without authority | No agreed owner for SM-1 (U3). |
| F6 | Material omission | Unmapped-slug behaviour (M4) and change notice (M6). |
| — | Below the bar | V1 isn't a criterion for integration readiness. It stays a hypothesis and doesn't affect this decision. |

**Disposition: not ready for integration reliance.**

Next action: steps 1–4 of the plan below. Scoping go-live to exclude combined science is a choice for the acceptance authority. This assessment can't make it.

---

## 5. Delivery plan (sketch, unratified, not checked against a schema)

**Goal.** Teachers using the partner's tool see our lessons under the correct subjects, at agreed versions, with defined behaviour when something doesn't match.

**Users and value**
- **Teachers:** they can find our lessons in their own taxonomy. This is offered value, a **hypothesis**.
- **The partner:** a mapping it can verify.
- **Us:** a seam we can trust.

**Why this should work.** Fixtures with an independent expected answer, run against a versioned mapping, catch failures where the shape is right but the meaning is lost.

**Steps, in order**

| # | Step | Depends on |
|---|---|---|
| 1 | Read rev 5 for the slug set and stability rules (M1, U4). Request the partner's mapping table at a named taxonomy version (U2). | — |
| 2 | Owner decision: who owns SM-1 and the change-notice lead time (U3, M6) | 1 |
| 3 | Curriculum subject leads write fixtures: per slug, the expected partner subject(s). Include combined science, multi-subject lessons and an unknown slug. | 1 |
| 4 | Add a contract test in our repo: every published slug has a fixture, and the test fails when a slug is added without one | 3 |
| 5 | The partner runs the fixtures against its mapping and returns the results | 2, 3 |
| 6 | Revise SM-1, then re-run connect and assess | 4, 5 |
| 7 | Go live | 6 shows ready, or ready with conditions accepted by the authority |

**Acceptance criteria and proof types**
- **AC1:** every published slug has an independently sourced fixture. **Repo-safe:** the contract test from step 4.
- **AC2:** the partner's mapping passes every fixture at named versions. **Owner-held:** partner owner, with the result recorded on the ticket.
- **AC3:** an unknown slug produces the defined unmapped behaviour. **Owner-held:** partner test evidence.
- **AC4:** combined-science lessons appear under the agreed subject(s) in the partner's staging environment. **Owner-held:** our curriculum lead observes it.
- **AC5:** an assessment disposition is recorded, with the acceptance authority named.

**Out of scope**
- Proving V1. The teacher study is a separate inquiry, not a gate on go-live.
- Changing API rev 5.

---

## 6. The revision: the partner splits "combined science" into three subjects, effective immediately

**The revision's own status**
- It is a **reported** change. We have been told about it; we haven't observed it.
- The three subject names, their definitions, and what happened to existing combined-science assignments are all **unknown**. I'm not assuming they are biology, chemistry and physics.
- "Immediate effect" means the change took effect before we heard about it. If any form of the integration is already running, it may be misfiling lessons now. That is an **unknown**, and worth checking first.

**Effect on each part**

| Part | Effect |
|---|---|
| **User value** | V1 stays a **hypothesis**, with a new defeater for combined-science teachers: their lessons may be hidden under a subject that no longer exists, or scattered across three. The split might also help, through finer detail. Both are hypotheses. A new need question, **unknown**: do teachers of an integrated combined-science course want their lessons split three ways? The demo remark was made under the old taxonomy, so it is now out of date for combined science. |
| **Write (SM-1 → rev 2, revise mode)** | Our side doesn't change. Rev 5 and our slugs stand; this is a change to the partner's endpoint. But the meaning changes: combined science now needs a one-to-many partition. Deciding which of the three subjects a lesson belongs to may need a per-lesson attribute. If rev 5 doesn't expose one, the partner can't map deterministically. That is an omission at our end. Three options, which the owners must choose between: (a) show each lesson under all three subjects (duplication); (b) a partner-held table assigning each lesson; (c) API rev 6 adds a field. Changing a settled contract needs its own authority. M5 and M6 move from "not yet agreed" to required: this event is exactly the case they would have guarded against. |
| **"Complete" promise** | Now **stale**. It was made against the previous taxonomy. Whether the partner has updated it is **unknown**. I'm not calling it false. |
| **Connect (SEAM-1)** | Reopened, because the partner's endpoint changed. New counterexamples: lessons stuck under the removed subject; saved searches or links pointing at the old subject; the partner's interface on the new taxonomy while its mapping table is still old. Outcome: still **undecidable**, now with a possible live risk. |
| **Assess** | The rev 1 assessment says nothing about rev 2. F4 hardens from an untreated unknown to a confirmed gap, and F6 (no change notice) has now actually happened. The disposition stays **not ready**. Readiness for single-subject slugs, scoped to exclude combined science, still needs its own assessment and the owners' acceptance. |
| **Plan** | New step 0: get the revision in writing, with taxonomy version ID, the three subjects' names and definitions, effective time, and what became of existing assignments. Also check the partner's live tool for misfiled lessons (owner-held). Step 2 gains the owner decision between options (a), (b) and (c). Step 3's combined-science fixtures need a per-lesson (or per-unit) expected subject from our curriculum leads; that workload is **unknown**. AC4 is rewritten for the three new subjects. Step 7 still depends on step 6. |

**What the revision doesn't change**
- The schema tests still pass. They are still **observed** for shape only.
- API rev 5 is unchanged.
- Our commitment (M1) is unchanged.

---

## Questions for you as owner

1. Who owns SM-1, and what change-notice lead time should we ask for?
2. For combined science, do we choose duplication, a partner-held lesson table, or an API rev 6? And until that's settled, do we scope go-live to exclude combined science?
3. Should I write SM-1, SEAM-1 and the plan sketch into this repo? It has no plan-node schema yet, so I'd use a plain markdown layout unless you point me to the estate.
