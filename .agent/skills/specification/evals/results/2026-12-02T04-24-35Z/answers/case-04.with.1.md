I've drafted the contract below. Your working directory has no files, so I couldn't read either side's schema, code or mapping table. Wherever the contract depends on a field I haven't seen, it says so and lists it as an open question instead of guessing. The draft defines what each side owes. It hasn't been tested against either side yet, so it isn't proven that both sides can meet it.

---

# SPEC: Subject-slug mapping contract (curriculum API → consuming tool)

**ID / revision / status:** `subject-mapping-contract` r0.1. Proposed, not adopted. It should be stored in a place both teams can edit, such as a shared repository or the API docs (to be decided).

**Subject:** the boundary where API lessons, keyed by subject slug, become lessons the tool shows to teachers under its own subjects. The contract covers what this mapping means, not how the tool implements it.

**Purpose:** a teacher who picks a subject in the tool should see exactly the lessons that belong to that subject, each one once, and no lessons from other subjects.

**Constraint:** neither schema changes. Everything here must work with fields that already exist.

## 1. Terms

| Term | Meaning |
|---|---|
| **Slug** | A subject identifier the API returns, e.g. `combined-science`. These examples are illustrative; the real list is the API's published set (see Q1). |
| **Tool subject** | An entry in the tool's own subject taxonomy. |
| **Mapping table** | The tool's declared list of (API slug → zero or more tool subjects), possibly depending on context. |
| **Context** | Existing API fields that change what a slug means, e.g. key stage or exam board. Whether these fields exist is open (Q3). |
| **Composite slug** | A slug whose lessons cover more than one of the tool's subjects. `combined-science` is assumed to be one (it spans biology, chemistry and physics). This needs confirming (Q2). |
| **Overlap** | The same lesson ID appearing under more than one slug. |

## 2. Worked cases (they test the terms above)

- **Success:** the API returns *n* lessons for `physics` at KS4. The table maps `physics` to the tool's Physics subject. The teacher sees exactly those *n* lessons under Physics, once each.
- **Composite collapsed:** `combined-science` maps to a single component. The table picks the first match, or matches on "science" in the slug. A photosynthesis lesson then shows under Physics. *Expected to be one of the reported faults.*
- **Composite expanded:** `combined-science` maps to Biology, Chemistry and Physics together. Every combined-science lesson appears under all three subjects, so two-thirds of what each teacher sees is wrong.
- **Overlap merged:** `biology` and `combined-science` both map to one tool subject, "Science", and share lesson IDs. Teachers see duplicate lessons.
- **Context ignored:** `science` at KS3 and `combined-science` at KS4 are treated as the same thing, or the opposite mistake is made.
- **Unknown slug:** the API adds a slug the table doesn't have. The tool silently drops its lessons or files them under a default subject.
- **Slug repurposed:** a slug keeps its name but its content changes. The table goes stale with no visible failure.

## 3. What the API owes (provider)

- **A1 Complete slug list.** At each API revision, the API team must publish the full set of subject slugs, through an existing endpoint or the docs (which one is open, Q1). If the list is incomplete, the tool can't build a full table.
- **A2 Stable meaning.** Once a slug is published, it must not be reused with a different meaning. Adding, retiring or changing the meaning of a slug must be announced at least a notice period before it takes effect. The API team sets that period (open).
- **A3 Stated meaning for each slug, including composites.** For each slug the API must state:
  - what the slug covers;
  - for composite slugs, whether their lesson IDs also appear under the component slugs (overlap) or never do.

  This is the main obligation for combined science. Without it, neither side can tell a correct mapping from a wrong one.
- **A4 Context that changes meaning.** If a slug's meaning depends on context (key stage, exam board, tier), the API must name the existing field that carries that context and promise to populate it on every lesson where it matters.
- **A5 Correct keying.** Every lesson returned under slug S must fit S's stated meaning (A3). If a lesson is keyed wrongly, that is an API defect, not a mapping defect.
- **A6 Per-lesson discipline (only if a field already exists).** If an existing field identifies a combined-science lesson's discipline (biology, chemistry or physics), the API must document it and populate it. If no such field exists, the API makes no such promise, and the tool must not behave as if it had one (see T3).

## 4. What the tool owes (consumer)

- **T1 Declared table that covers every slug.** The tool must keep a versioned mapping table with an explicit entry for every slug in the A1 list. "No equivalent subject" is an allowed entry; a missing entry is not.
- **T2 Table is the only source of mappings.** Mappings must come from the table alone. The tool must not infer them from slug strings, display names or partial matches such as "*science*".
- **T3 Composite slugs handled as the API defines them.** For a composite slug the tool must do one of the following:
  - (a) map it to one matching tool subject, if the taxonomy has one;
  - (b) map it to a parent subject that covers all its components;
  - (c) route each lesson individually, but only using the A6 field.

  The tool must never collapse a composite to one component, and never copy all its lessons into every component.
- **T4 No duplicates.** When several slugs map to one tool subject, the tool must show each lesson ID once.
- **T5 Context used.** Where A4 names a context field, table entries must depend on it, and the tool must apply the entry that matches that context.
- **T6 Unknown slugs are visible.** A slug that isn't in the table must not be dropped silently or filed under a default subject. The tool must:
  - hold its lessons back from teacher-facing subjects;
  - record the slug and lesson count where the tool team will see it;
  - leave the decision to whoever owns the table.

  How alerts reach the owner is the tool team's choice.

## 5. What the mapping as a whole must guarantee

These are the checks a test can run across both sides.

- **M1 Every lesson accounted for.** For each slug and context, every lesson the API returns either appears under at least one tool subject, or is listed as deliberately excluded (a "no equivalent subject" entry, or held back under T6).
- **M2 No wrong placement.** A lesson appears under tool subject X only if the table maps its slug (in its context) to X, or the A6 field routes it to X.
- **M3 No duplicates.** Within one tool subject, each lesson ID appears at most once.
- **M4 Table matches the slug list.** The table version in use covers the slug list for the API revision being consumed. If it doesn't, T6 applies.

**Deliberately left open:** display order, wording of subject names, caching, and how the tool stores the table. Neither side may rely on the other's choices in these areas.

## 6. Who decides what

| Area | Responsible |
|---|---|
| Slug list and what each slug means (A1–A6) | API team |
| Tool subjects, the mapping table, unknown-slug handling (T1–T6) | Tool team |
| Whether a combined-science lesson "belongs" under a given tool subject | **Open.** Someone with curriculum expertise should decide, not either engineering team. |
| Disputes over M1–M3 failures | **Open.** Needs a named person or forum. |

## 7. Evidence plan

- **Expected-answer fixture.** A curriculum expert, not the tool's code, writes a small set of known lessons with their correct tool subjects. It must include:
  - combined-science lessons from each discipline;
  - a lesson that appears under two slugs;
  - a KS3 versus KS4 pair;
  - an invented unknown slug.

  The tool's output is checked against M1–M3 using this fixture. The expected answers must not come from the tool's own table, or the test would only check the table against itself.
- **Live coverage check.** For each API revision, compare the A1 slug list with the tool's table (M4). Count lessons per slug from the API against lessons shown per tool subject (M1, M3).
- **Teacher reports.** Each confirmed combined-science complaint becomes a permanent case in the fixture.
- **Current status:** no evidence yet. No conformance claim can be made.

## 8. Likely causes of the teacher reports (not yet tested)

These are guesses, not findings. Each one points to a specific check:

- **Collapse to one component** (breaks T2/T3): look for first-match or substring logic in the table code.
- **Copied into every component** (breaks T3): combined-science lessons appear under all three science subjects.
- **Duplicates** (breaks T4): repeated lesson IDs under a merged "Science" subject.
- **Key stage ignored** (breaks T5).
- **Wrong keying in the API** (breaks A5).

**Next step:** pull one reported case, trace the lesson ID from the API response to where the tool displays it, and see which obligation it breaks.

## 9. Open questions

| # | Question | How to handle it | Effect |
|---|---|---|---|
| Q1 | Where does the API publish its full slug list? | **Blocks** T1/M4 being checked | Without it, "covers every slug" can't be confirmed |
| Q2 | Is `combined-science` really composite, and does it share lesson IDs with the separate-science slugs? | **Blocks** choosing between T3 options and T4 behaviour | The core of the teacher complaint |
| Q3 | Which existing field carries key stage or exam-board context? | **Short investigation** of the API's responses | Decides whether T5 applies |
| Q4 | Does an existing per-lesson discipline field exist (A6)? | **Short investigation** | Without it, T3 option (c) isn't possible; only (a) or (b) remain |
| Q5 | Does the tool's taxonomy have a combined-science or parent science subject? | **Short investigation** | If neither exists and Q4 finds no field, no correct mapping can be built with both schemas frozen. That trade-off must be raised with whoever owns the no-schema-change constraint. |
| Q6 | Notice period for slug changes; who settles disputes | **Accepted for now.** Must be named before the contract is adopted. | Without them, A2 and §6 can't be enforced |

## 10. When to revise

Revise when the API publishes a new slug list, the tool's taxonomy changes, an open question is answered, or a new kind of teacher report appears.

---

**Most important point:** Q5 could make the contract impossible to meet as things stand. If the tool has no combined-science or parent science subject, and no existing API field says which discipline a combined-science lesson belongs to, then no mapping can place those lessons correctly without a schema change. Answer Q2, Q4 and Q5 first.

Once both teams have adopted their halves (sections 3 and 4) and the open questions that block them are answered, the next step is to test that both sides' promises actually fit together. After that comes a readiness check for live use.
