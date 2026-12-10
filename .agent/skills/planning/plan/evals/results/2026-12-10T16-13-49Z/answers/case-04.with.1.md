I've worked through all five stages and then traced the revision. Some limits first. The working directory is empty, so there is no curriculum API contract, partner taxonomy, test suite or plan estate (schema, templates, validator) for me to read. Everything below rests only on the three facts you gave me. Statuses are: **observed** (O), **hypothesis** (H), **promise** (P), **unknown** (U). I've also marked one thing as an **assertion**: a party said it, but it isn't a commitment and nothing supports it.

---

## 1. Value: what's claimed, for whom, and the evidence

**Who uses what:**
- **Teachers** use the partner's tool to find lessons for what they teach.
- **The partner** is a technical consumer of our API: it reads our subject slugs and maps them into its own taxonomy.
- **Us**: we provide the curriculum API at revision 5.

We control what the API supplies and what each slug means. We don't control the partner's mapping, its interface, or how fast teachers work.

**Need (H):** a teacher preparing a lesson needs to find our lessons under the subject terms they already use, so they can plan. No research is cited for this. It's an assumed need.

**What we can offer:** our lessons appear under the partner's subjects, filed correctly, for subjects we publish. We can **promise** our side: slug enumeration, stable slug meaning, and notice before changes. Whether rev 5 already says this is **U** (§2, O1). "Faster" is an outcome we can only contribute to, never promise.

**The claim chain.** Each step is a separate claim, and none proves the next:

| Claim | Status |
|---|---|
| API matches the rev 5 schema | **O**, as you reported. It shows shape only. |
| Every slug reaches the right partner subject | **U**. The partner says the mapping is "complete" (**assertion**), and there are no combined-science fixtures (**O**: the fixtures are absent). |
| The integration works end to end | **U**. No end-to-end check is reported. |
| Teachers find the *right* lessons | **U**. "Right" isn't defined. |
| Teachers find them *faster* | **H**. The only support is one teacher's remark in a demo (**O** that they said it). That's one person, under demo conditions, with no baseline and no measurement. |
| The integration *causes* the speed-up | **U**. |

**Research that could settle it:** a timed find-task study measuring both speed and correctness against a baseline, with "right lesson" defined first. That design belongs to structured-inquiry's design-inquiry stage. I haven't invented a sample size or threshold. Until it's done, "faster" must not appear in external copy.

---

## 2. The mapping contract (write mode, draft revision 0, **proposed** and not adopted)

**Subject:** the mapping from our subject slugs at API rev 5 to the partner's taxonomy. It's a data transformation, and the intended use is integration.

**Ownership:** we own the slugs and what they mean. The partner owns its taxonomy and its mapping table. **Who adopts this contract is U**, and that blocks adoption.

**Example cases** (slug names are illustrative):
- **Success:** one of our slugs maps to exactly one partner subject. Every lesson with that slug appears under that subject, and a teacher of that subject would recognise it as belonging there.
- **Adverse cases:**
  1. The combined-science slug, whose shape is **U** to me.
  2. A slug added after the mapping was built.
  3. A slug with no partner equivalent.
  4. One slug that needs several partner subjects.
  5. Two slugs collapsed into one partner subject.
  6. Our API errors and the tool shows "no lessons".
  7. A phase or key stage changes where a lesson belongs (**U** whether it does).

**Obligations:**
- **O1 (us):** for rev 5, the API must publish the full list of subject slugs. A slug's meaning must not change within a revision, and any change to it is a new revision with notice. *Whether rev 5 already states this is **U**; I need to read it.*
- **O2 (partner):** for every slug in that list, the mapping must give exactly one declared outcome: mapped (with one-to-one, one-to-many or many-to-one stated) or explicitly unmapped. This is what "complete" has to mean. Today it's an **assertion**, not a **promise**.
- **O3 (partner):** where one slug maps to several partner subjects, the mapping must state a rule for which lesson goes where, using data our API actually provides. *Whether rev 5 has a per-lesson attribute that could drive this is **U**.*
- **O4 (partner):** an unknown or unmapped slug must show up as unmapped and raise an alert. It must not be silently dropped or filed under the wrong subject.
- **O5 (both):** the mapping must be pinned to both the API revision and the partner taxonomy revision. A change to either reopens it. *The partner taxonomy has no revision identifier I know of (**U**), which blocks this.*
- **O6 (meaning):** a lesson filed under partner subject C must be one a teacher of C would accept as C. The evidence for this is subject-expert review of golden fixtures. Schema tests can't show it.

**Left to the partner:** interface, ranking and display names.

**No consumer may rely on:** any slug not in the published list, or anything about combined science until O3 is settled.

**How each unknown is handled:**
- Combined-science behaviour: **blocks** integration reliance for that subject.
- Partner taxonomy revision: **blocks** O5.
- Who adopts the contract: **blocks** adoption.
- Phase dependence: limited investigation while the fixtures are built.

**Evidence plan:** a golden mapping table covering every slug, reviewed by a subject expert who is independent of the partner's implementation, so the expected answers don't come from the code being checked. A partner-side contract test runs against our published slug list and the golden table.

---

## 3. The seam between our API and the partner's tool (connect mode)

**What crosses it:** the partner's tool depends on our API and transforms our slugs into its subjects.
- **Our end:** API rev 5, which has a record.
- **The partner's end:** the taxonomy and mapping have **no written record or revision**. That is the main finding. Connect needs both sides written down, so I can only list the cases below.

**Where both sides could be valid and the pair still fails:**
1. **Format kept, meaning lost:** combined-science lessons all go to one science subject. The data passes the schema, but teachers of the other sciences miss those lessons.
2. **Versions that never met:** we add a slug in rev 6, and the mapping pinned to rev 5 silently drops it (O4 breached).
3. **Stale cache:** the partner caches our subject list.
4. **Many-to-one collapse:** two of our slugs merge and lose a distinction. Is that loss allowed? It isn't declared.
5. **Failure looks like absence:** our API returns an error and the tool shows "no lessons". A teacher would conclude no lessons exist.

**Does it hold?** It can't be decided from the material supplied. For combined science there's a known evidence gap. Whether fixtures exist for the other subjects is **U**.

**Sent back to each side:**
- **Us:** confirm or add O1, and state our error behaviour.
- **Partner:** a taxonomy revision identifier, a declaration covering every slug (O2), and what happens to unmapped slugs (O4).

---

## 4. Ready for integration reliance? (assess mode)

**Assessed:** mapping contract draft revision 0, API rev 5, and "schema tests pass", for the partner shipping a tool that teachers will rely on.

**Independence:** none. I wrote what I'm assessing, in the same session.

**Acceptance authority:** **U**. It needs naming.

| Finding | Class | What it blocks |
|---|---|---|
| Passing schema tests offered as evidence of readiness | False assurance | Integration |
| "Complete" and "faster" treated as fact | Misclassified claims | Integration and external claims |
| No combined-science fixtures, no semantic fixtures, no end-to-end check | Missing evidence | Integration |
| No partner taxonomy revision, no unmapped-slug behaviour, no adoption authority | Material omission | Integration |
| Combined-science routing rule (O3) | Unresolved unknown | Combined science |
| Contract is proposed, not adopted | Unauthorised readiness if anyone declares it ready | Integration |

**Disposition: not ready for integration reliance.** It is ready for discussion only.

**Reassess when:** the contract is adopted at revision 1, the golden fixtures exist, and the seam is checked again with both sides written down.

---

## 5. Delivery plan (**sketch**: governs no work until you ratify it)

There's no plan estate here, so I can't validate this against a schema.

**Goal:** teachers using the partner's tool get our lessons under the correct partner subjects, and the failures above are visible rather than silent.

**Users:**
- Teachers: correctly filed lessons. Any speed benefit is **H**.
- The partner: a mapping that's pinned to both revisions and tested.
- Us: early warning of drift.

**Why it should work:** the failure risks sit in meaning (O2–O6), not in shape. Golden fixtures plus a contract test catch drift at the point where it happens.

**Steps, in order:**
1. **Owner decision (you):** name who adopts the mapping contract and who accepts the integration.
2. Read API rev 5 and confirm O1. If it's missing, our record needs a revision (write mode).
3. Get the partner's taxonomy revision ID and their mapping table as an artefact.
4. Author a golden mapping table for every slug, including combined science, with an independent subject expert. *(Needs 2 and 3.)*
5. Adopt mapping contract revision 1 jointly. *(Needs 1 and 4.)*
6. Run a partner-side contract test against our slug list and the golden table, including a made-up unknown slug to check O4.
7. Check the seam again, then assess again for integration. *(Needs 5 and 6.)*
8. Run an end-to-end check in the partner's staging environment.
9. Separately, not gating 1–8: run the design-inquiry for the "faster" claim.

**Acceptance criteria and their proof:**
- Every rev 5 slug has a declared outcome. *Repo-safe:* the fixture test.
- Every combined-science lesson appears under the partner subject the golden table says. *Owner-held:* a dated observation in partner staging, by the named acceptor.
- An unknown slug appears as unmapped and raises an alert. *Owner-held:* partner CI.
- No external copy claims "faster" until it's measured. *Owner-held:* a comms review.

**Out of scope:** measuring the speed claim inside this delivery, and the partner's interface and ranking.

---

## 6. Revision: the partner splits "combined science" into three subjects, effective immediately

**What changed:** the partner's taxonomy, on the partner's authority.
- The split itself: **O** as reported to us.
- Which three subjects: **U**. Biology, chemistry and physics is only a **H**.
- Whether there's a published taxonomy revision: **U**.
- Effective time is "immediate". When we observed it is now. These are different times, which matters for what's already live.

**What it alters, section by section:**

- **§1 Value.** The demo remark was made against a configuration that no longer exists, so it's now **stale**. "Faster" stays **H** with even weaker support. A new adverse journey appears: a teacher of combined science, which may be taught as one course (**H**), may now have to search three places. Whether the split helps or hurts that teacher is **U**. The research in §1 must now include them.

- **§2 Mapping contract.** Combined science is now necessarily one-to-many, so O3 goes from a possible concern to blocking. The partner's "complete" assertion was made about the old taxonomy, so it's **superseded**. Completeness is **U** again, and the case that changed most is the one with no fixtures. The data format is probably unchanged while the meaning isn't: it looks backward-compatible but isn't.

  There are three ways to route lessons. I'm not choosing; this is for whoever holds the authority:
  - (i) File each lesson under all three subjects. Lessons land under the wrong science.
  - (ii) The partner classifies lessons by hand. That classification would be partner-owned and not versioned against our data.
  - (iii) We add a per-lesson discipline attribute. That reopens our settled rev 5, as a rev 6 through our own change process.

- **§3 Seam.** It reopens with a new case: the taxonomy changed immediately while the mapping still points at a retired subject, so combined-science lessons are dropped or filed wrongly *now*. How the change is being rolled out (does the old category survive as an alias?) is **U**. Whether the partner's tool is serving teachers right now is **U**, and that decides how urgent this is.

- **§4 Assessment.** The previous assessment covered the old taxonomy and says nothing about the new one. It's still **not ready**, with one more blocking finding. Schema tests may still pass, and that still shows nothing about meaning.

- **§5 Plan.** It stays a sketch.
  - **New step 0, before everything else:** find out whether teachers are using the tool now and what it does with combined-science lessons today. *Owner-held.*
  - Step 3 now needs the post-split taxonomy revision.
  - Step 4's golden table must be written against the three new subjects.
  - **New owner decision:** choose routing option (i), (ii) or (iii). If (iii), our API rev 6 needs its own delivery plan, and steps 4–8 wait on it.
  - **New acceptance criterion:** no lesson lands under a retired category.

- **Unchanged:** the schema-test result (**O**, still about shape only), the API rev 5 obligations (unless option iii is chosen), and the need hypothesis.

---

**Decisions only you can make:**
1. Who adopts the mapping contract and who accepts the integration?
2. Which combined-science routing option: (i), (ii) or (iii)?
3. Can you confirm whether the partner's tool is live with teachers now?

If you want this kept, point me at the repo with the API contract and plan estate. I'll then write the mapping contract and plan as files and check them against the real rev 5.
