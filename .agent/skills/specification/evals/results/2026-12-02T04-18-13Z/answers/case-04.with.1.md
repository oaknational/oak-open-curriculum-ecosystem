I couldn't find either side's contract in this workspace, so I couldn't check any of this against your actual slugs, taxonomy or current mapping. What follows is a contract for the link between the API and the tool. Each obligation is stated so either side can test it, and items marked **[unknown]** need an answer from the side that owns them. It uses only existing fields and behaviour; the only new things are documentation and a shared test set.

---

# Subject-mapping contract: Lessons API → consuming tool

**Relation:** The tool converts each API subject slug into one of its own subjects.
**Provider:** Curriculum Lessons API, revision **[unknown]**. The source of truth is the API's published docs.
**Consumer:** The tool's subject mapping, revision **[unknown]**. The source of truth is the tool's mapping table.
**Purpose:** When a teacher picks subject *S* in the tool, they see every lesson whose API subject falls within *S*, nothing outside it, and no lesson labelled more precisely than the API supports.

## What the API owes

| # | Obligation | How to test it |
|---|---|---|
| P1 | **A complete, documented list of subject slugs** for each revision. It includes every combined-science slug and its variants (exam board, tier, key stage) if those exist. | The documented list matches the distinct slugs in a full crawl of responses. |
| P2 | **A written meaning for each slug**: which sciences it covers, which key stages, and which exam boards or tiers. For example: "`combined-science` = GCSE Combined Science (biology, chemistry and physics content), KS4." | A meaning exists for every slug in P1. |
| P3 | **A stated rule for how lessons are filed under slugs.** It says whether a lesson appears under exactly one slug or can also appear under, say, `biology`, and whether a combined-science lesson can be about one science. | The rule is documented and holds across a full crawl. |
| P4 | **A statement of whether the science within combined science can be worked out from existing fields** (for example a unit or programme field), and if so, how. If it can't, the API says so explicitly. | Either a documented rule or the explicit statement that it can't be done. |
| P5 | **No silent change of meaning.** Adding, renaming, retiring or changing the scope of a slug gets a changelog entry and notice period **N [to agree]** before it ships. | The changelog shows each change at least N before release. |
| P6 | **The slug is the only authority on subject.** No other field overrides it. | Documented. |

## What the tool owes

| # | Obligation | How to test it |
|---|---|---|
| C1 | **One complete, explicit mapping table** covering every slug in P1 for the API revision the tool targets. Each row is one of four kinds: 1→1, 1→many, many→1, or *excluded (with a reason)*. | A table/list diff finds no unmapped slugs. |
| C2 | **Exact matching only.** No substring, prefix or fuzzy matching, and no fallback to a "nearest" subject. | Code review, plus a test using decoy slugs such as `science`, `combined-science-x` and `biology-combined`. |
| C3 | **Combined science is never made more precise than the API allows.** If P4 says the science can't be worked out, a combined-science lesson must not show up as Biology-only, Chemistry-only or Physics-only content. The tool chooses and documents one policy: map it to a combined or "Science" subject, or show it under each science with combined-science lessons visibly marked as such. | The fixture in J1 passes. |
| C4 | **Unknown slugs fail visibly.** A slug missing from the table is left out of results and triggers an alert or log. It never goes to a default subject. | Inject an unknown slug and confirm it is excluded and an alert fires. |
| C5 | **No duplicates.** If one lesson reaches the same tool subject through two slugs, it appears once, matched on lesson ID. | The J1 fixture includes a lesson filed under two slugs. |
| C6 | **Tied to an API revision.** The tool records which API revision its table targets and re-checks C1 whenever a P5 change notice arrives. | The revision is recorded and a re-check is on file for each notice. |

## Joint obligation

**J1. A shared test set of combined-science lessons.** It lists real lessons for each combined-science slug, with the tool subject(s) each one must and must not appear under. The API side vouches that the lessons are correct and the tool side runs the set in CI. Either side's change reopens it.

## Combinations where both sides follow their own rules but the result is still wrong

1. **The meaning is lost.** `combined-science` → `Physics` because the first lesson someone checked was about physics. Each side is fine on its own, but teachers see biology lessons under Physics. C3 rules this out.
2. **Prefix matching.** `combined-science` contains `science`, so it lands in the KS3 "Science" subject. C2 rules this out.
3. **Two filings disagree.** A lesson filed under both `biology` and `combined-science` shows up twice, or under two subjects that conflict. C5 and P3 rule this out.
4. **A new variant slips into the default.** The API adds a slug such as `combined-science-higher` and the tool sends it to a default subject. Teachers lose lessons without noticing. P5 and C4 rule this out.
5. **Lessons go missing.** A teacher filters on Biology. Combined-science lessons with biology content are mapped somewhere else, so the results are incomplete even though each lesson is mapped "correctly". This happens if C3 isn't documented. It's a policy choice, but it has to be visible to the teacher.

## Status and missing evidence

- **Can the two sides be relied on together? Not decidable from what I have.** I don't have either side's documented contract, the real slug list, the tool's taxonomy or the current mapping table.
- **First step:** sort the teacher reports into *missing*, *extra*, *wrong label* or *duplicated*. Each type points to a different item above (5, 2, 1 or 3 respectively), so this shows where the current fault is.

## What each side needs to provide

- **API:** documentation for P1–P4, especially P4. Whether the science inside combined science can be worked out decides which C3 policies are possible.
- **Tool:** the C1 table and a written C3 policy.

---

Reopen this contract when either side's revision changes, a slug changes meaning, or the tool's taxonomy changes. Whether "combined science" and the tool's "Biology" mean the same thing to teachers is a question about whether the two category systems line up, not about the data link. If the two sides disagree on it, that needs its own review.

If you point me at the API docs and the tool's mapping code, I can fill in the unknowns and check the current mapping against this contract.
