I've written the contract below. The working directory is empty, so I couldn't read either side's schema, the API's subject slugs, the tool's categories or the teacher reports. Everything here comes from your description. Anything I couldn't confirm is listed as an open question at the end, not assumed.

---

# Subject-mapping contract: Curriculum Lessons API → consuming tool

**ID / revision / status:** `SMC-001` rev 0.1 · subject: the mapping between the two systems' subject lists · **status: draft for discussion, not adopted**

## 1. Purpose and boundary

- **Purpose:** a teacher who looks up a subject in the tool sees every lesson the API files under the matching subject, each lesson once, and no lessons from other subjects.
- **Parties:** the API is the **provider**. It decides what each subject slug means. The tool is the **consumer**. It owns its own subject list and decides how API slugs map onto it. Teachers are affected by the result.
- **In scope:** what each side owes so that an API slug turns into tool subjects correctly.
- **Out of scope:** changes to either side's schema (ruled out), lesson content, search ranking, and the tool's user interface beyond where a lesson came from.
- **Fixed constraint:** both sides must meet this contract using **only the fields that already exist**. The mapping table in §4 is versioned reference data, not a schema change.

## 2. Example cases

| # | Case | Required result |
|---|---|---|
| S1 | A KS3 lesson filed under `biology` | Shown once under the tool's Biology subject |
| A1 | A KS4 lesson filed under `combined-science`, covering biology content | Mapped by the rule in the table (C2). It is never placed by guessing from the slug text, and never placed in one science chosen arbitrarily |
| A2 | The same lesson ID filed under both `biology` and `combined-science`, and both map to the same tool subject | Shown **once** in that subject (C4) |
| A3 | The tool matches slugs by substring, so `combined-science` matches its "Science" subject, or whichever entry comes first | Not allowed (C1) |
| A4 | The API adds a new slug, e.g. a tiered combined-science variant | The tool shows it as unmapped and raises an alert. It never quietly drops it or puts it in a default subject (P2, C3) |
| A5 | A slug is retired, or reused with a different meaning | Retired: announced in advance. Reuse with a different meaning: not allowed (P2) |
| A6 | `combined-science` is mapped to Physics only | Not allowed: biology and chemistry lessons would be lost without notice (C2) |

## 3. Obligations

### What the API owes

- **P1 – Published slug list.** For each API revision, the API must publish the complete set of subject slugs that can appear in responses. For each slug it states the definition, which key stages it covers, and whether it is a **combined subject**. For `combined-science` that means saying which disciplines it draws on and whether its lessons can also appear under `biology`, `chemistry` or `physics`.
  - *If it fails:* any slug in a response that isn't on the list is an API defect. The tool handles it under C3.
- **P2 – Stable slugs.** A slug's meaning must not change without notice. Adding, renaming or retiring a slug must be announced at least **N days** in advance (N is still to be set, see U4). A retired slug must never be reused with a different meaning.
- **P3 – What "filed under a slug" means.** The API must say what it means for a lesson to be returned under slug X, and whether a lesson keeps **the same ID** when it appears under more than one slug. The tool can only remove duplicates (C4) if this holds.
- **P4 – Consistent responses.** Every lesson must come back under a slug from the published list. "This subject has no lessons" must look different from an error.
- **The API does not owe:** knowledge of the tool's subject list, or any meaning in how slug text is built. The tool may not treat `combined-science` as "science" plus a modifier.

### What the tool owes

- **C1 – Exact matching only.** The tool must map slugs by **exact string match** against the mapping table (§4). No substring, prefix, fuzzy or text-based guessing.
- **C2 – Each combined slug has a stated rule.** Every table row must say whether the slug maps to one tool subject, to several, or to a combined-science subject. For `combined-science` the tool must choose one of these rules and record it:
  - **(a)** map it to the tool's own combined-science (or general Science) subject; or
  - **(b)** show each lesson under **all** of Biology, Chemistry and Physics, labelled with where it came from (C5); or
  - **(c)** map each lesson to a single science, but **only** if an existing API field reliably identifies that lesson's discipline (see U2).

  Mapping the whole slug to one arbitrary science is not allowed.
- **C3 – Unmapped slugs are visible.** If a slug isn't in the table, its lessons must not be dropped silently or put in a default subject. They are held back or shown as "unmapped", and the tool logs it and alerts its owner.
- **C4 – No duplicates.** If the same lesson ID reaches the same tool subject through more than one slug, it is shown once. This relies on P3.
- **C5 – Show where a lesson came from.** The tool keeps the original API slug and shows it to the teacher, e.g. "from Combined Science, KS4".
- **C6 – Recheck on each API revision.** Whenever the published slug list (P1) changes, the tool checks that every published slug has a row in its table, and alerts on any that don't.

## 4. The mapping table

- **Format:** a versioned table with these columns: `api_slug`, `key-stage scope`, `tool subject(s)`, `rule (single / several / combined / per-lesson)`, `reason`, `who set it`, `date`, `API revision it was checked against`.
- **Who decides:**
  - The tool's owner writes the rows, because the target subjects are theirs.
  - The API's owner checks that each row reads the API slug's meaning correctly.
  - **Who settles a disagreement is not yet decided (U4).**

## 5. Evidence plan

| Claim | How to check it | Expected result comes from |
|---|---|---|
| P1 / P4 | API contract test: every slug that appears in responses is on the published list | The published list |
| P3 | Test that shared lessons keep the same ID under `biology` and `combined-science` | API curriculum data |
| C1 / C3 / C6 | Tool test: every published slug has a row, matching is exact, and an unknown slug triggers the unmapped path | The table plus the published list |
| C2 / C4 end-to-end | A **set of reference combined-science lessons**, each with the tool subjects it should appear under, written by a curriculum subject specialist | The specialist. Not the tool's current output, which is what's under test |
| Fix confirmed | Re-run the lessons from the teacher reports | Teachers or the specialist confirm the results are right |

## 6. Open questions

| ID | Question | How it's handled | Effect |
|---|---|---|---|
| U1 | **What actually causes the current bug.** Candidates: (H1) substring or prefix matching; (H2) `combined-science` mapped to a single science; (H3) duplicates from shared lessons; (H4) a new or variant slug falling into a default subject | Limited investigation: run every `combined-science` lesson through the tool's current mapping and compare against the reference set | **Blocks** saying the bug is fixed. It does not block adopting this contract |
| U2 | Does any existing API field identify each combined-science lesson's discipline? | Check against the API schema | If not, rule C2(c) can't be used without a schema change, so only (a) or (b) are possible |
| U3 | Does the tool's subject list include a combined-science or general Science subject? | Ask the tool's owner | Decides whether rule (a) is available |
| U4 | The notice period N, who owns the table, and who settles disagreements | Needs a decision from someone with authority over both systems | **Blocks** adopting the contract |
| U5 | Do slugs vary by key stage, tier or exam board? | Check against the published list | May add rows to the table and test cases |

## 7. Readiness and next steps

- **Ready for:** discussion only. It isn't ready to implement until U2–U4 are answered.
- **Once each side's current behaviour has been written down against P1–P4 and C1–C6:** the next step is to check whether the API's guarantees actually cover what the tool relies on. That check should pay particular attention to duplicate lesson IDs and to API revisions arriving while the tool is still on an older table.
- **After that:** a separate readiness review of the revised version, with evidence.

---

**Key points:**
- **The tool must never work out a subject from the slug's text.** "combined-science" contains "science", and substring matching is the most likely way to get exactly the wrong results teachers are seeing.
- **The tool must choose an explicit, recorded rule for combined subjects** instead of quietly picking one science.
- **The API must publish its slugs and their meanings, and keep them stable.**
- **Your schemas may limit the options.** If the API has no existing field giving each combined-science lesson's discipline, then splitting those lessons into Biology, Chemistry and Physics isn't possible without breaking the "no schema change" constraint. Settle that (U2) before the tool chooses its rule.

If you point me at the API schema and the tool's mapping code, I can replace the placeholders and check which of H1–H4 is actually happening.
