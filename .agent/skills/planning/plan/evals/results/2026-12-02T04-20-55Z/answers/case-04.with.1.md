# Lesson-finder integration: from the value claim to a delivery plan, then the combined-science split

**Grounding.** The working directory is empty. There is no rev-5 contract, no schema tests, no partner mapping and no plan estate in it. Everything below rests only on your brief, and I haven't run or inspected anything. So "observed" here means **observed by your team, as reported to me**. Claim labels used throughout:

- **Observed:** someone saw it happen.
- **Hypothesis:** a claim to test.
- **Promise:** someone's commitment, not yet witnessed.
- **Unknown:** no evidence either way.

---

## 1. User value: what is claimed, for whom, on what evidence

**Who is involved**
- **Teachers** use the partner tool. They are the people the value claim is about.
- **The partner tool** is a technical consumer of our API.
- **We** provide the API.
- **Combined-science teachers** are the group most at risk of being left out.

**Claim (a), "teachers will find the right lessons faster", is really six claims stacked together.** Only the first has any evidence:

| # | Claim | Status |
|---|---|---|
| 1 | Our API responses match the rev-5 schema | **Observed** (schema tests pass) |
| 2 | Each slug lands in the partner subject with the same meaning | **Unknown** |
| 3 | The partner tool lets a teacher find lessons it surfaces | **Unknown** |
| 4 | A teacher finds the *right* lesson | **Hypothesis** |
| 5 | They find it *faster*, compared with an unnamed baseline | **Hypothesis**, not measured |
| 6 | The integration *caused* the speed-up | **Hypothesis**, no causal design |

**The demo evidence.** What we observed is that one teacher *said* this, under demo conditions. That isn't a measurement of speed, and it says nothing about how many teachers would agree or in what settings. We don't know whether that teacher teaches combined science.

**A defeater to keep visible.** If combined-science lessons are silently dropped, teachers would see fewer results. That could *feel* faster while being wrong. A faster search is not evidence that the mapping is correct.

**What each side controls**
- **We control:** serving lessons under stable subject slugs, as the rev-5 contract says. That's a promise backed by shape tests.
- **The partner controls:** the mapping. Their "complete" is a promise nobody has witnessed.
- **Neither of us controls:** whether teachers find lessons faster. That's an outcome we can only hope to influence.

**Need N1 (hypothesis).** A teacher planning a lesson needs to find lessons that fit their subject inside the tool they already use.

**Candidate stories**
- **S1:** Each slug's lessons appear under the correct partner subject, including combined science.
- **S2:** A slug with no mapping shows up as a visible failure, never a silent drop.
- **R1 (research, separate from integration):** Measure time-to-find against a baseline. I haven't invented a sample size or threshold. This goes to inquiry design.

---

## 2. The mapping contract (write mode, proposed rev 1)

**Ownership.** We own the set of subject slugs. The partner owns the mapping and their taxonomy. Nothing here overrides the partner's authority over their side.

**Worked cases**
- **Success:** `biology` maps to partner "Biology", and the lessons match.
- **Adverse cases:**
  - combined science;
  - a slug we add in a later revision;
  - a lesson tagged with two subjects;
  - a slug we deprecate;
  - a partner taxonomy version neither side recorded.

**Obligations**

| ID | Obligation | Owner | Status |
|---|---|---|---|
| M1 | Publish the closed list of subject slugs in rev 5, with each slug's meaning | Us | **Unknown** whether rev 5 already does this |
| M2 | Every slug maps to at least one partner subject, or is explicitly marked unmapped with stated behaviour | Partner | **Promise** ("complete"), not witnessed |
| M3 | For each slug, declare whether it maps one-to-one, one-to-many or many-to-one. Every one-to-many mapping needs a rule for which lessons go where | Partner | **Unknown** |
| M4 | A lesson shown under a partner subject belongs to that subject's meaning | Joint | **Unknown**, no fixtures |
| M5 | Unknown slugs are surfaced or logged, never dropped. Slug changes are announced with notice | Partner (handling); us (notice) | **Unknown**; notice period undecided |
| M6 | The mapping names the API revision and partner taxonomy version it was built against | Partner | **Unknown** |

**Left free:** display labels, ordering, and the partner's internal taxonomy structure.

**"Complete" has two meanings, and neither has been checked:**
- Every one of our slugs has a target.
- Every partner subject has a source.

**How each unknown is handled**
- **Combined-science mapping:** blocks integration reliance.
- **The "complete" claim:** a bounded check. Get the mapping file and test it against the M1 slug list.

---

## 3. The seam between our API and the partner tool (connect mode)

**What crosses the seam.** Each slug is translated into a partner taxonomy node, and the partner tool depends on that.
- **Our endpoint:** the rev-5 API.
- **Partner endpoint:** version **unknown**. That alone is a finding.

**What each side supplies or assumes**
- **We supply:** schema-valid responses. Schema tests prove shape only, not meaning.
- **The partner assumes:**
  - slugs are stable;
  - the slug list is closed and complete;
  - each slug has one subject meaning;
  - most mappings are one-to-one.

None of these assumptions is backed by anything in the brief.

**Counterexamples: each side passes its own checks, but the pair fails**
- **C1:** Combined-science lessons all land under Biology. The shape survives, but the chemistry and physics meaning is lost.
- **C2:** The combined-science slug has no mapping and is silently dropped. This is the "faster" defeater from §1.
- **C3:** We add a slug in rev 6 that the partner has never seen.
- **C4:** A lesson tagged with two subjects appears twice.
- **C5:** "Complete" turns out to mean every partner node has a source, but some of our slugs have no target.

**Verdict.** Whether the seam holds **can't be decided from what we have**, and it is **blocked for combined science**.

**Obligations returned to each side**
- **To us:** M1 (publish the slug list) and M5 notice.
- **To the partner:** a versioned mapping file plus the M3 rules.

---

## 4. Is the record ready for integration reliance? (assess mode)

**What was assessed**
- **Record:** the rev-5 contract, mapping contract M rev 1 (proposed), and the seam record.
- **Use being judged:** the partner putting the tool in front of teachers and relying on the mapping.
- **Acceptance authority:** **unknown**. It needs naming on both sides. I can supply findings, not the decision.
- **Independence:** none. I wrote the record I'm assessing.

**Findings**
- **Mislabelled claim (false assurance risk):** passing schema tests are being offered as evidence of integration readiness. Shape evidence can't support a claim about meaning.
- **Mislabelled claim:** the partner's "complete" is a promise, not an observation.
- **Mislabelled claim:** value claim (a) is presented as an outcome but is a hypothesis. It doesn't gate integration, but it **must not appear in external claims**.
- **Missing evidence:** there are no combined-science fixtures, and nobody has inspected the mapping file.
- **Unresolved unknowns:**
  - the partner taxonomy version;
  - how slug changes are announced;
  - who holds acceptance authority.

**Disposition: not ready for integration reliance.** It is ready for discussion.

**What would change it to "ready with conditions"** (D1–D4):
- **D1:** The mapping file is delivered with its versions.
- **D2:** A totality and cardinality test passes against the M1 slug list.
- **D3:** Combined-science fixtures exist, with expected results written by a subject reviewer, not derived from the mapping.
- **D4:** The handling for unknown slugs is agreed.

---

## 5. Delivery plan (sketch; there is no estate to write it into)

**Frontmatter**
- `status: sketch`. It governs no work until the owner ratifies it.
- `serves`: **unknown**, because there is no strategic node.
- `impact_areas`: **unknown**, because there is no registry.

**Goal.** Teachers using the partner tool reach our lessons under the correct subject.

**Mechanism.** A versioned, tested mapping plus visible failure handling. The speed claim stays a hypothesis.

**Steps, in fixed order:**

| # | Step | Proof type | Depends on |
|---|---|---|---|
| T1 | Generate the rev-5 slug list from the contract (M1) | repo-safe | — |
| T2 | Get the partner mapping file, with API revision and taxonomy version (M6) | owner-held (partner) | — |
| T3 | Test that every slug has a target, and that each declares its cardinality (M2, M3) | repo-safe | T1, T2 |
| T4 | Subject reviewer writes combined-science fixtures and one per cardinality class | repo-safe test; owner-held review | T2 |
| T5 | Contract test for new and unknown slugs (M5) | repo-safe | T2 |
| T6 | Joint run against partner staging | owner-held | T3–T5 |
| T7 | Reassess, D1–D4 | — | T6 |
| R1 | Design the value inquiry (not a gate on integration) | — | owner decision |

**Acceptance criteria**
- T3 passes.
- The T4 fixtures pass with reviewer sign-off recorded.
- The T6 observation is dated and recorded by a named person.

**Out of scope:** claiming any speed or outcome benefit.

**Owner decisions needed**
- Who holds acceptance authority.
- The slug-change notice period.
- Whether to fund R1.

---

## 6. The revision: the partner splits "combined science" into three subjects, effective immediately

This follows the change procedure. The claim that changed is the partner's taxonomy, which is the partner's authority. Keep the old revision of every record. The change takes effect now; every record above was built against the old taxonomy.

**Value (§1)**
- Need N1 is unchanged. But what counts as the "right lesson" for a teacher browsing one of the three new subjects needs restating.
- If the demo predates the split, it now speaks to a taxonomy that no longer exists. That makes it weaker still, and it stays anecdotal.
- Combined-science teachers move from "at risk" to **directly affected now**.
- **New unknown, and the most urgent one:** is the integration already live? If teachers are using it, "immediate effect" means they are seeing *something* today. Nobody has observed what.

**Mapping contract (§2)**
- Our combined-science slug now maps to three partner subjects. Whether we have one combined-science slug or several is **unknown**.
- M3 now needs a rule for which lessons go to which of the three. Three ways to do it, each with a cost:
  - **Map to all three:** duplicates lessons and loses meaning.
  - **Split by a lesson-level attribute:** only possible if rev 5 exposes one, which is **unknown**. If it doesn't, our contract needs a write pass to rev 6.
  - **Leave it unmapped:** excludes combined-science teachers.

  This is a joint decision between owner and partner. I'm not making it.
- The partner's "complete" promise was made against the old taxonomy. It is now **superseded**, not just unwitnessed.
- **New obligation:** a symmetric M5. The partner must give *us* notice of taxonomy changes. This revision is the evidence that its absence matters.

**Compatibility by dimension**

| Dimension | Effect of the split |
|---|---|
| Syntax | Unchanged. Our schema tests **still pass**, which is the trap: green while the meaning is broken |
| Meaning | Broken for combined science |
| Behaviour | **Unknown**. It depends on what the partner tool does with the old node |
| Authority | A one-sided change revealed a missing obligation |
| Evidence | Combined-science fixtures must now target three nodes |

**Seam (§3)**
- The seam is reopened because an endpoint changed.
- **New counterexamples:**
  - **C6:** The old mapping points at a retired node, so lessons are orphaned or errors are thrown.
  - **C7:** Lessons appear in all three new subjects.
  - **C8:** Teachers' saved searches or caches still reference the old node.
- **Unknown:** whether the three new subjects overlap the partner's existing Biology, Chemistry and Physics nodes. If they do, other subjects are affected too.
- Seam status: **fails or can't be decided** for combined science. For other subjects it **needs reconfirming**. That's a cheap, bounded check.

**Assessment (§4)**
- The earlier disposition was for the pre-split pairing and is **not evidence about the new one**.
- New disposition: **not ready**.
- If the integration is live, this is an operational problem now, not only a readiness question.

**Plan (§5): what moves**
- **New first step, T0:** find out whether the integration is live and what the partner tool currently shows for combined science. Owner-held.
- **New step, T2':** get the post-split mapping and taxonomy version. It replaces T2.
- **New decision step, T3a:** owner and partner choose the one-to-many rule. T3 and T4 depend on it.
- **Possible blocking dependency:** if the rule needs a lesson-level field rev 5 doesn't expose, our contract goes through a write pass to rev 6 before T3. That in turn means a new assessment.
- **T4 is redesigned:** fixtures for each of the three new subjects, plus C6–C8.
- **Acceptance criteria and out-of-scope** are re-trued in the same edit. Partner change notice moves into the contract's scope.
- **The owner bound needs re-costing** at the widened scope.

**Through all of this, the statuses stay where the evidence put them.** Schema conformance is still the only observation. Mapping correctness is still unknown. "Complete" has gone from promise to superseded. "Faster" is still a hypothesis, now with weaker support.

I haven't written any files: this workspace has no plan estate or curriculum artefacts. If you point me at the repo that holds the rev-5 contract, I can write the mapping contract and the plan node there and run the T1 slug list against the real contract.
