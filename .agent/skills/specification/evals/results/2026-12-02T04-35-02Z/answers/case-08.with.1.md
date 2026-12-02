I analysed this as a check on whether the two endpoints can be relied on together. Short answer: **the connection fails for the intended reliance.** Both sides pass their own checks, but what B gets from A no longer means what B's mapping assumes. The teachers' reports fit what the facts predict.

## Seam record

| Field | Content |
|---|---|
| Relation | B **transforms** A's subject slugs into B's taxonomy |
| Endpoints | A: curriculum API **rev 5**. B: teacher tool **rev 2**, whose mapping table was built against A **rev 3** |
| Intended reliance | Teachers, including double-award teachers, find the right lessons under the right subject |
| A supplies | Lessons keyed by `biology`, `chemistry`, `physics`, `combined-science`. A `combined-science` lesson covers all three sciences for the double-award course |
| B assumes | Every incoming slug matches a mapping row exactly, and every lesson belongs to exactly one of Biology, Chemistry or Physics |
| What must be preserved | The subject's meaning and the lesson itself (none may go missing) |
| Allowed loss | None is stated. B drops unmatched slugs without telling anyone, so lessons can be lost unseen |
| Failure behaviour | A: not stated. B: drops silently, with no error, log or "unclassified" bucket |
| Evidence | Schema validation and tests on each side separately. **Nothing tests the rev 5 × rev 2 pair** |

## Compatibility argument

**Status: fails** for double-award teachers. It **holds only under unverified conditions** for single-science lessons.

1. **The versions never met.** B's table describes A rev 3. Nothing establishes that A's slugs or their meanings stayed the same through rev 4 and rev 5. "B's tests pass" only tells us B agrees with its own picture of A rev 3.
2. **B has no matching target.** B's taxonomy can hold one of three single sciences. A `combined-science` lesson is either about all three or about a *course* rather than a subject. B's taxonomy can express neither, so no exact-match row can preserve the meaning.
3. **Schema validity doesn't mean the meaning survived.** A's output is valid and B's output is valid. The meaning is lost in between, and neither side's checks look at that gap.
4. **The silent drop hides the failure.** Since nothing is surfaced, the only detector left is teachers noticing that lessons are missing, which is what happened.

## Cases where each side is valid and the pair still fails

| # | Case | Outcome |
|---|---|---|
| 1 | `combined-science` lesson with no row in B's table | **Dropped silently**, so the lesson goes missing (matches the reports) |
| 2 | `combined-science` lesson with a row mapping it to one science, e.g. Biology | **Filed under the wrong science**: the chemistry and physics content is mis-filed (matches the reports) |
| 3 | A slug added, renamed or redefined between rev 3 and rev 5 | Either dropped or mis-mapped. Possible, but the facts given can't confirm it |
| 4 | Imagined fix: map `combined-science` to all three sciences | Still fails. An exact match gives one target per slug, so the table can't express this. Even if it could, double-award lessons would mix with single-science lessons and teachers still couldn't find *their course's* lessons |

From the facts given, I can't tell which of cases 1–3 is producing each report. The reports of lessons "filed under the wrong science" mean some route sends combined-science lessons to a single science. That could be case 2 or case 3. An exact-match table with no row can only produce case 1.

## Missing evidence

- **A's slug and definition changes from rev 3 to rev 5.** This would confirm or rule out case 3.
- **B's actual table rows for `combined-science`.** These decide between cases 1 and 2.
- **Whether A tags each combined-science lesson with the sciences it covers.** This decides whether B could even classify them per science.
- **A seam test** that runs A rev 5's real slug set through B rev 2's table and checks that every slug is either mapped or explicitly rejected.

## Obligations to return to each side

- **B** (to be written into B's own spec, not decided here):
  - State which revision of A it supports and check it on input.
  - Replace the silent drop with a visible rejection (logging, an alert, or an "unclassified" bucket).
  - B's owner must decide how B represents double-award content: a Combined Science subject, a course field, or multiple subjects per lesson.
- **A**:
  - Publish each revision's slug set and any meaning changes, as a change record downstream consumers can act on.
  - State whether `combined-science` names a course or a content area, and whether lessons say which sciences they cover.
- **The connection itself**: a test, owned by whoever runs the integration, that requires every slug A produces to be handled, run every time either side releases a new revision.

## Next steps

- **Fixing B's or A's obligations:** that's the skill's write mode.
- **The subject-vs-course question:** A treats `combined-science` as a course and B thinks only in subjects. Choosing between those two frameworks is a reframing question for `parallax-frame`.
- **Readiness:** once fixed, the pair needs its own assessment for this reliance. Passing tests on each side separately doesn't count as that.
