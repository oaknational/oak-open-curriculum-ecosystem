I couldn't save a file (writing is disabled in this session), so the full contract is below. The workspace was empty, so I had no slug lists, schemas or mapping code to check against. The slug names are examples, and the causes I list for the combined-science errors are guesses until someone compares them with the real code and the teacher reports.

# Subject-mapping contract: Lessons API → consuming tool (rev 0.1, draft)

**Who's involved.** The API decides what each subject slug means. The tool owns its own list of subjects and the translation into it. Teachers only see the end result, so they can't tell a mapping error from a missing lesson.

**Where the contract lives.** Neither schema changes, so the contract is carried by three things: the fields the API already returns, the tool's existing subjects, and a **mapping table**. The mapping table is a versioned data file that both sides agree on. Editing it doesn't change either schema.

## What a correct result looks like, and what's probably going wrong

**Correct:** at mapping-table revision M (checked against API slug list revision S), a teacher picks *Combined Science (KS4)*. They see every lesson the API lists under `combined-science` for KS4, each one once, and no separate-science lessons.

**Likely causes of the reports (unconfirmed):**

| # | What teachers see | Likely cause |
|---|---|---|
| A1 | Combined-science lessons filed under one science, e.g. only *Physics* | A slug that should go to several tool subjects was squeezed into one arbitrary one |
| A2 | KS4 *Science* mixes combined and separate-science lessons | Two API slugs merged into one tool subject without keeping the difference |
| A3 | The same lesson appears twice | The lesson is listed under two slugs, and the tool doesn't remove duplicates by lesson ID |
| A4 | Combined-science lessons missing | The slug isn't in the mapping, or a prefix/fuzzy match fails on `combined-science` |
| A5 | Results changed after an API release | A slug was added, renamed or redefined without telling the tool |
| A6 | KS3 `science` and KS4 `combined-science` grouped the wrong way | The mapping depends on key stage, but the tool translates the slug alone |

## What the API owes

- **P1. A complete slug list.** It publishes every subject slug it can return, with a revision number.
- **P2. Stable meaning.** A slug's meaning (which subject, which key stages, combined or separate) doesn't change within a revision. A change in meaning gets a new revision, even if the slug text stays the same.
- **P3. Notice of changes.** New, retired, renamed or redefined slugs are announced N days ahead, with an old-to-new list. A retired slug is never quietly given a new meaning.
- **P4. Clear listing rules.** It says whether one lesson can appear under more than one slug. If it can, the lesson ID is the same everywhere it appears.
- **P5. Context fields.** It says which existing fields (key stage, tier, exam board) change what a slug means, and guarantees those fields are present whenever they matter.
- **P6. Slugs are opaque.** The text of a slug carries no promised meaning. Consumers must not parse slugs.

## What the tool owes

- **C1. Use the table, never guess.** Every translation comes from a row in the mapping table. No prefix, substring or "closest match" logic.
- **C2. Cover every slug.** The table records which API slug revision it was checked against. Every slug in that revision has a row, even if the row says "not shown". A release check fails if a current slug has no row.
- **C3. Keep the shape of each row.** A row can send one slug to zero, one or several tool subjects. The tool must not cut a several-subject row down to one.
- **C4. Report unmapped slugs.** Lessons under an unmapped slug are counted and reported to the tool owner. Teachers are never told "no lessons" for a subject when the real cause is an unmapped slug.
- **C5. Remove duplicates.** Each lesson ID appears once per tool subject. This relies on P4.
- **C6. Don't merge combined and separate science silently.** They go to different tool subjects, or the merge is recorded and approved by the curriculum authority.
- **C7. Make reports traceable.** For each lesson shown, the tool can say which API slug and which table revision placed it there.
- **C8. Use key stage where it matters.** Where P5 says a field changes a slug's meaning, the table looks up slug plus that field, not the slug alone.

## The mapping table

Each row has: API slug, any qualifying field (e.g. key stage), tool subject(s) or "not shown", whether it maps to one or several subjects, the reason, and who approved it. The file also records its own revision and the API slug revision it was checked against. The API owner decides what slugs mean, the tool owner writes the table, and a named curriculum authority settles disputes.

**Nobody may rely on:** lesson order, the format of slug text, or how the tool lays out subjects (as long as C6 holds).

## How each side shows it's keeping its promises

None of these exist yet.

1. **Reproduce the teacher reports first** and sort each one into A1–A6.
2. **Golden test:** a curriculum specialist writes down the expected tool subject for a sample of combined, separate and KS3 science lessons, without looking at the mapping table. The tool's output is compared against that list.
3. **Coverage check at each release:** every slug in the API's list has a row in the table (C2).
4. **API-side contract tests** for stable lesson IDs (P4) and the presence of context fields (P5).

## Open questions

| | Question | What happens until it's answered |
|---|---|---|
| U1 | What are the real slugs and tool subjects for the sciences? | The table can't be built |
| U2 | Do API lessons already include key stage or tier? | If not, C8 can't be met without a schema change. You'd either accept the ambiguity as a known limitation or drop the no-schema-change rule. **This is the most likely gap.** |
| U3 | How many days' notice (N) for slug changes? | P3 can't be checked |
| U4 | Who is the curriculum authority? | Adoption is blocked; no one can approve a C6 merge |

**Next steps:** once both sides adopt their halves, test whether the API's promises actually meet the tool's assumptions, starting with U2. Once U1 and U4 are answered and the golden test and report sorting exist, judge whether the contract is ready to build.

This draft is ready for discussion between the two owners. It isn't ready to build from until U1 and U4 are answered.
