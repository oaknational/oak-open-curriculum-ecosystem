# Lesson-finder integration: from the value claim to a delivery plan, then the taxonomy split

**What this rests on.** The working directory is empty. There is no API contract, no mapping file, no test output and no plan estate here. Everything below comes from your brief, and I haven't seen any of the artefacts. I wrote all the records in this session and also reviewed them, so the reviews are not independent.

Status labels used throughout: **observed** (someone saw it, with the source named), **hypothesis**, **promise** (a commitment someone stated but hasn't evidenced), **unknown**.

---

## 1. What value is claimed, for whom, and on what evidence

**Who uses what:**
- **The partner tool** uses our API (rev 5) to get our subjects and lessons, and maps our subject slugs to its own taxonomy.
- **Teachers** use the partner tool to find our lessons using the partner's subject names.
- **Others affected:**
  - combined-science teachers, the most likely to be failed by the mapping;
  - our curriculum team, who know what each slug means;
  - support staff on both sides.

| ID | Claim | Kind | Status | Evidence and its limits |
|---|---|---|---|---|
| N1 | A teacher planning lessons needs to find our lessons that match what they teach, using the subject names they already use. | Need | **Hypothesis** (assumed, not researched) | None |
| V1 | "Teachers will find the right lessons faster" | Outcome / contribution claim | **Hypothesis** | One teacher's remark in a demo. There was one teacher, in a demo setting, with no baseline. "Right" is undefined and "faster" was never measured. |
| (b) | "The partner's mapping is complete" | Partner's statement about their own work | **Promise** (unverified) | No fixtures and no totality check |
| (c) | "Our schema tests pass" | Shape conformance of our API | **Observed** (reported by you, run not seen by me) | Shows our responses are valid against our own schema. It says nothing about what the mapping means or whether the partner's tool is happy with it. |

**V1 is really two claims.** "Right" depends on the mapping preserving meaning, which the contract below can test. "Faster" depends on the partner's interface and the teacher's situation, and only research with teachers can show it.

**The claims are separate links in a chain, and none proves the next:**
1. Schema tests pass.
2. The mapping preserves meaning.
3. The tool works.
4. A teacher can use it.
5. A teacher finds the right lessons.
6. It is measurably faster.
7. The integration is what made it faster.

Today only link 1 is observed (and only as reported to me).

**Candidate stories:**
- **S1:** A teacher choosing partner subject X sees all of our lessons mapped to X and none mapped elsewhere.
- **S2:** If one of our slugs has no mapping, it is reported somewhere visible, not silently dropped.

Both are candidates only. Neither is ready.

**Testing V1** needs its own study design. It does not block integration, but it does block any outward "faster" claim, for example in launch materials. I haven't invented a sample size or threshold for it.

---

## 2. The mapping contract (MC-1, rev 0, proposed)

**What it covers:** the function from our subject slugs (as enumerated by API rev 5) to partner taxonomy version T.

**Who owns it:** we own the slugs and their meaning, and the partner owns the taxonomy. **Nobody has been named as owning or accepting the mapping itself.** This is unknown and blocks integration.

**The success case:** our slug `biology` maps 1:1 to partner subject "Biology". Every biology lesson appears there and nothing else does.

**The failure cases:**
- Combined science, where the mapping is probably 1-to-many or many-to-1.
- A slug we add later that the mapping doesn't know.
- A slug we retire.
- A partner subject with no equivalent on our side.
- A mapping that depends on key stage or programme. Whether that applies is unknown.

**Obligations:**

| # | Obligation | How it would be proved |
|---|---|---|
| O1 Totality | Every slug in rev 5's subject set has exactly one row: either *mapped* (target IDs plus declared cardinality) or *explicitly unmapped* (with a reason). A missing row is never allowed. | An exhaustive check. The slug set is finite, so "complete" can be checked mechanically. Right now it is only a promise. |
| O2 Cardinality | Every 1:n or n:1 row declares how lessons are split or combined. "Show all lessons under all targets" is allowed only if declared as a known loss. | Fixtures |
| O3 Meaning | The lessons shown under target X are exactly the ones our curriculum puts under the mapped slug. | Fixtures written by our curriculum reviewers, not generated from either implementation |
| O4 Versioning | The mapping records the API contract revision and taxonomy version it was built against. A change to either makes it stale until re-verified. | A version check at the seam |
| O5 Unknown slugs | The tool must not silently drop a slug it doesn't recognise. | An adverse-case fixture |

**Deliberately left free:** the partner's labels, ordering and display.

**Open questions, each with how it is handled:**
- **Mapping authority:** blocks integration.
- **Combined-science semantics:** blocks integration for combined science.
- **Whether rev 5 promises stable slugs and advance notice of changes:** a bounded check. Read rev 5; if it's silent, that is a gap to fix in our own API spec.
- **Whether the partner versions its taxonomy:** blocks integration.

---

## 3. The seam between our API and the partner tool (SE-1)

**What kind of connection:** the tool depends on our API rev 5, and the mapping translates our slugs into the partner's taxonomy.

**A finding before any analysis:** the partner's side has no revision number and no written contract. MC-1 is our proposal and the partner hasn't adopted it. So whether the two sides fit is **undecidable from what we have**, overall and for combined science in particular.

**Ways each side passes its own checks while the pair fails:**

| # | What goes wrong | Do our schema tests catch it? |
|---|---|---|
| C1 | Combined science is mapped only to "Biology". The data is schema-valid, but chemistry and physics lessons are mislabelled or missing. | No |
| C2 | We add a slug in a way rev 5 allows. The "complete" mapping silently drops it. | No |
| C3 | The mapping was written against an older subject list, so the two versions never actually met. | No |
| C4 | Two of our slugs collapse into one partner subject, producing duplicates or a confusing order. | No |
| C5 | Our tests check our output against our own schema. They test nothing the partner relies on. | (This is the oracle problem itself) |

**What each side would need to add:**
- **Our API spec:** confirm or add that the subject set can be listed, slugs stay stable, and changes come with advance notice.
- **The partner:** a mapping revision ID, totality, declared cardinality, and visible handling of unknown slugs.

---

## 4. Is the record ready for integration reliance?

**What I assessed:** MC-1 rev 0, SE-1 and API rev 5, for live integration where the partner tool presents our lessons to teachers. This is a review of my own work, not an independent one.

| Finding | Class | What it blocks |
|---|---|---|
| "Complete" is presented as if established, with no evidence | False assurance | Integration. It goes back to being a promise. |
| Passing schema tests being read as integration readiness | False assurance (risk) | Integration. They only show the data's shape. |
| No combined-science fixtures | Missing evidence | Integration for combined science |
| No mapping owner and no revision ID | Material omission | Integration |
| Rev 5's rules on slug changes are unknown | Open question, not yet handled | Ongoing operation after launch |
| V1 is worded as a benefit | Wrongly classed (it is a hypothesis) | Doesn't block integration. It blocks any outward "faster" claim. |

**Verdict: not ready for integration reliance.** It is ready for discussion with the partner.

**Who can accept the remaining risk:** not named. It needs our integration owner and the partner, and this assessment can't supply that decision.

**Reassess when:** either side's revision, the evidence, or the authority changes.

---

## 5. Delivery plan (draft, not approved)

**The problem:** teachers using the partner tool may be shown wrong or missing lessons (hypothesis). The likely cause is a mapping whose meaning nobody has verified, behind checks that only test data shape.

**Goal:** teachers using the partner tool see the right set of our lessons under each partner subject, and any failure is visible rather than silent.

**Order of steps** (→ means "comes after"):

1. **Decision needed from you:** name who owns the mapping and who accepts the integration.
2. Read rev 5 for subject listing, slug stability and change notice. Revise our spec where it's silent.
3. **Partner (→1):** deliver the mapping as a versioned artefact, stating which API revision and taxonomy version it targets.
4. **(→2, 3)** Totality check: compare rev 5's subject list against the mapping rows, in our CI.
5. **(→3)** Our curriculum reviewer writes the meaning fixtures independently, combined science first.
6. **(→4, 5)** Run the seam contract test.
   - Our side: in CI.
   - Partner's side: owner-held proof, with the partner as verifier and a dated record.
7. **(→6)** Re-run the seam analysis and readiness assessment on the new revisions.
8. **Running alongside, not gating integration:** design the V1 study. It gates outcome claims only.

**Acceptance criteria:**
- **AC1:** every rev 5 slug has a row. Proof: repo-safe, totality check in CI.
- **AC2:** every combined-science fixture passes. Proof: repo-safe on our side; owner-held for the partner's run.
- **AC3:** an unknown-slug fixture shows up in the partner's error reporting. Proof: owner-held.
- **AC4:** a stamped readiness verdict for integration.

**Out of scope:** proving "faster", the partner's interface, and changing our own subject taxonomy.

**Status:** draft. There is no plan estate in this workspace, so I haven't written a node file, and I haven't given estimates.

---

## 6. The revision: the partner splits "combined science" into three subjects, with immediate effect

**How I'm treating it:** this is a change by the partner, under the partner's authority, moving the taxonomy from version T to T+1.
- **Status:** observed (reported to us). I haven't seen the new taxonomy.
- **Unknowns:**
  - which three subjects it splits into;
  - whether the old ID is retired or redirects;
  - whether the tool is live now, and so whether teachers are already affected.

**What it changes in each earlier section:**

| Section | What changes | Status after |
|---|---|---|
| **1. Value** | N1 and V1 are unchanged in kind and still hypotheses. The demo remark predates the split, so it now relates to a superseded setup and is weaker. Combined-science teachers become the group most at risk during the switchover. The acceptance test for S1 has to be rewritten for three targets. | V1: hypothesis (weaker). Harm to combined-science teachers: unknown. |
| **2. Mapping (MC-1 → rev 1)** | The combined-science row becomes 1-to-3. **The key new question: does rev 5 expose anything that says which of the three a lesson belongs to** (for example unit or component tagging)? If it doesn't, the mapping can't split correctly from our data. That leaves three options: show everything under all three as a declared loss, change our API (rev 6, our call), or leave combined science out of the first launch. The data shape is unaffected, but the meaning is broken. | Ability to split: unknown, to be resolved by reading rev 5. |
| **(b) "Complete"** | Even if it was true for version T, that says nothing about T+1. | Promise, now also stale |
| **(c) Schema tests** | Still pass, and still can't see any of this. That shows exactly why a green check isn't readiness. | Observed (reported), unchanged, irrelevant to the split |
| **3. Seam** | Reopened because the partner's side changed. New failure cases: (C6) links to the retired combined-science ID return empty results; (C7) the 1-to-3 split fans out into triple-listed lessons. "Immediate effect" means there is no period where old and new coexist. | Combined science: fails or undecidable. Everything else: still undecidable. |
| **4. Readiness** | The earlier verdict was for version T and isn't evidence about T+1. There is a new blocking finding (a split that may not be achievable), and it needs a new assessment. | Still **not ready**, now with a stronger reason |
| **5. Plan** | Step 2 now also asks whether rev 5 has the split information. Step 5's fixtures target T+1's three subjects. New step 3a: ask the partner what happens now to existing combined-science links (the switchover behaviour). New decision for you: (i) accept over-listing as a known loss, (ii) start an API rev 6, or (iii) leave combined science out of the first integration. Step 7 now runs against T+1. | Still a draft. Choosing (iii) narrows the scope; choosing (ii) widens it and would need fresh approval. |

**What needs deciding now:**
- Who owns the mapping and who accepts the integration.
- Which of options (i), (ii) or (iii) applies for combined science.
- Whether anyone confirms with the partner if the tool is live. Under an immediate split, any live combined-science links may already be returning empty or wrong results. That is an **unknown** we should resolve, not assume.
