# Can the teacher tool (B) be relied on with the curriculum API (A)?

**No, not for teachers of the double-award course.** The connection breaks in two ways, and both match what those teachers are reporting. For single-science teachers it probably works, but only if the biology, chemistry and physics slugs didn't change between A's revision 3 and revision 5. Nothing you've given me shows whether they did. Each side passing its own schema checks and tests tells you nothing about whether they work together.

## The connection
- **Relation:** B transforms A's subject slugs into its own taxonomy.
- **Source:** A, revision 5. Slugs: `biology`, `chemistry`, `physics`, `combined-science`.
- **Target:** B, revision 2. Subjects: Biology, Chemistry, Physics.
- **Mapping:** an exact-match table built against A's **revision 3**. Any slug not in the table is dropped without warning.
- **Intended reliance:** teachers find the right lessons. For double-award teachers, that includes combined-science lessons.

## What each side provides and what's missing
- **A provides:** lessons keyed by slug and a valid schema. Nothing you've described covers:
  - which of the three sciences a combined lesson actually covers;
  - whether its set of slugs is a versioned contract that consumers are told about when it changes.

  Both gaps are findings in their own right. I haven't assumed anything to fill them.
- **B assumes:** every slug A sends maps to exactly one of its three subjects, and the slug set is still revision 3's.
- **What B does when something doesn't fit:** it drops the lesson silently. To a teacher, a dropped lesson looks the same as a lesson that doesn't exist.

## Why it fails
1. **B has nowhere to put a combined-science lesson.** A combined lesson covers all three sciences. B can only file a lesson under one of them. So B can do one of two things:
   - **No table entry:** the lesson is dropped, so it goes **missing**.
   - **An entry pointing at one science:** two-thirds of what the lesson covers is lost, so it's **filed under the wrong science**.

   Teachers are reporting both. That fits either a mix of the two cases or the version problem below. The facts you've given can't tell these apart.
2. **The two versions were never tested together.** The mapping table was built for revision 3. B's tests passing against revision 3 data says nothing about revision 5. If `combined-science` was added or renamed after revision 3, an exact-match lookup would miss it and the lesson would vanish. The same would happen to any of the other three slugs if they changed.
3. **The silent drop hides the problem.** Nothing on either side flagged the mismatch. You found out from teachers.

## Cases where both sides are valid but the pair fails
| Case | Result |
| --- | --- |
| A sends `combined-science` and B has no entry for it | Lesson missing |
| B's table maps a combined slug to one science, e.g. Biology | Lesson is in the wrong place or only partly filed. A chemistry teacher never sees it |
| A slug was renamed or added between revision 3 and revision 5 | Every lesson with that slug is missing |
| A plain `physics` lesson, with the slug unchanged | Works. This is why single-science teachers aren't complaining |

## Evidence I'd need
- The rows in B's mapping table for `combined-science`, or for whatever revision 3 called it. That tells us which failure is happening.
- A list of slug changes between A's revisions 3 and 5.
- A test running B against real revision 5 responses, with a count of lessons that get dropped.
- Whether A's lesson records say which sciences each combined lesson covers.

## What each side needs to fix
- **B (the transformation is B's):**
  - Represent combined science properly. Either add a Combined Science subject, or file each combined lesson under every science it covers. Then state what detail is still allowed to be lost.
  - When a slug isn't in the table, reject it and report it instead of dropping it.
  - Record which revision of A the mapping was built for, and fail loudly when A's revision doesn't match.
- **A:**
  - Treat the slug set as a versioned contract and tell consumers when it changes.
  - If B is meant to file combined lessons accurately, expose which sciences each combined lesson covers.

## Next steps
Use the specification skill's write mode to add these missing requirements to B's spec (and the change-notice requirement to A's). Then check the connection again and use its assess mode before telling double-award teachers they can rely on the tool.

There's also an open product question I haven't settled: for a double-award teacher, what counts as the right place for a combined lesson? That should be decided with those teachers, not inferred from the code.
