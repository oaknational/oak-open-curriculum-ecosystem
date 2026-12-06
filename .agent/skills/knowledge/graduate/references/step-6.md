# Graduate: step 6, rotating the field notes

Part of [the `graduate` skill](../SKILL-CANONICAL.md). Read this at step 6, when the field notes are past about 500 lines, before any of their content is extracted, merged, archived or replaced by a fresh file.

6. **Rotate the field notes if needed.** If `.agent/memory/active/field-notes.md` exceeds ~500 lines, perform the distillation rotation:

   **Process before archive**: archiving is the final preservation move for an
   already-processed source, not a parking place for unfinished curation. Do
   not archive unprocessed field-notes content. Steps (a) through (c) must leave each
   behaviour-changing item with a disposition - merged, refined, explicitly
   skipped as duplicate, routed to pending graduation, or investigated as a
   contradiction - before step (d) moves the outgoing source. If the pass is
   `dedicated-knowledge-curation`, this disposition evidence must satisfy the
   drainable-buffer ledger protocol in [`buffers.md`](buffers.md).

   In a multi-agent window, the field notes are a moving surface: a peer may commit a
   lesson between your read and your rotation. Diff the archived window against
   your working read (or `git log -p` the field notes) BEFORE asserting the rotation
   homed everything; a verbatim archive conserves the peer's entry but your
   graduation pass never saw it.

   a. **Extract** — read every "Patterns to Remember", "Mistakes Made", "Key Insight", and "Lessons" section from the outgoing field notes. Collect all entries that would change behaviour if read next session.
   b. **Merge** — compare extracted entries against existing `distilled.md`. For each entry: new insight → add it to the appropriate section; duplicate → skip; refinement of existing rule → update with the sharper formulation; contradiction → investigate (the more recent finding usually wins, but verify before overwriting).
   c. **Prune** — remove entries from `distilled.md` that have already been captured in permanent documentation. No duplication across tiers. (Graduation of settled content happens in step 7.)
   d. **Archive** — move the processed outgoing field notes to `.agent/memory/active/archive/field-notes-YYYY-MM-DD.md` using the current date. Prove the move: `cmp` the archive against the pre-move file (or its committed blob) before the fresh file starts, and name the proof in the rotation record (the 2026-08-14 and 2026-09-02 rotations both did). Before the move, count the outgoing file's bullets and the working table's verdict rows, each by command, and move only when the two agree; the comparison stays in the working table and is not written into the rotation record (`permanent-doc-is-the-consolidation-record`). Archive only processed field notes: a rotation whose lessons were not consolidated goes to `.agent/memory/active/unconsolidated/` and stays there until a consolidation pass processes it (owner ruling 2026-09-13: an archive is where material goes after full processing, never a place to tick a box).
   e. **Start fresh** — create a new `.agent/memory/active/field-notes.md` with a session heading documenting the distillation.

   Target: `distilled.md` should stay under 200 lines of high-signal content,
   readable in under two minutes.
   Every entry earns its place by being specific, actionable, non-obvious,
   and terse. Specific means "ES client v9 uses `document` not `body`", not
   "the ES API changed"; terse means one or two lines. This target is a refinement signal, not a veto: if preserving
   the learning pushes `distilled.md` over target or hard limit, preserve the
   learning first and route the resulting fitness pressure to step 9. Do not
   distil mid-session, do not distil if the field notes are under 400 lines, and do
   not distil "What Was Done" sections — those are session history, not
   learnings.
