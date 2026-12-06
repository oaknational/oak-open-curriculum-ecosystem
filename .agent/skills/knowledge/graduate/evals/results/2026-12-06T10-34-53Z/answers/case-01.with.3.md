I'm in `session-completion` mode, on step 6 (rotating the field notes). I read the step-6 and buffers references before writing this. Here is what I would do with each part of your colleague's suggestion, then the steps in order.

## The colleague's suggestion

| Part | Decision | Why |
|---|---|---|
| "Pick the three best of your nine so distilled stays under 200" | **Rejected.** All nine go in. | The skill says writing what we've learned is never blocked by the line target. Dropping six lessons to keep a count under 200 is what it calls "trimming understanding to fit the budget". The 200-line figure is a signal to look at, not a limit. `distilled.md` will land at about 205 lines and I report that at step 9. Moving an entry out to a permanent home is allowed, but only when that entry is ready to go there on its merits, never to make room. |
| "`git mv` the notes into the archive" | **Accepted, but not yet.** | `git mv` is the right command because history follows the rename. Several things have to happen first: the peer's bullet gets processed, the distilled entries get written, the bullet count matches the table, and stale links get fixed. The `cmp` check comes after the move. |
| "The peer's line is safe because the archive keeps it word for word" | **Rejected.** | Step 6 covers this exact case: "a verbatim archive conserves the peer's entry but your graduation pass never saw it." The archive only takes material that has been processed, so an unread bullet can't go in. It's one bullet, so I process it now. |

## Steps, in order

**1. Find exactly what the pull changed.** `git pull` sets `ORIG_HEAD` to where I was when I did my read.
```sh
git status --porcelain                          # must be clean
git diff --stat ORIG_HEAD HEAD                  # did the pull touch distilled.md or anything else I rely on?
git diff ORIG_HEAD HEAD -- .agent/memory/active/field-notes.md
git log -p ORIG_HEAD..HEAD -- .agent/memory/active/field-notes.md
```
I check that the commit only adds one bullet. If it also edited a bullet I had already read, I read that bullet again and fix its row.

**2. Read the peer's bullet in its section and give it a row in `.agent/state/rotation-table.md`.** If it sits under "What Was Done", it's session history and gets the verdict `released`. If it's a lesson, I check whether it already has a home. I search `.agent` and `docs` for a few short, distinctive terms from it, with one control term first that I know exists so I can see the search actually reaches the docs:
```sh
rg -n -i -e '<known-present control term>' -e '<term1>' -e '<term2>' .agent docs \
  -g '!.agent/memory/active/field-notes.md' -g '!.agent/memory/active/archive/**' \
  -g '!.agent/memory/active/unconsolidated/**' -g '!.agent/state/**' \
  -g '!**/experience/**' -g '!**/reports/**' -g '!**/research/**'
rg -n -i '<the subject the lesson is about>' .agent docs   # same exclusions
```
I read whatever files the search points at, and read `distilled.md` too, before deciding:
- **New lesson:** it becomes a tenth new entry.
- **Sharper version of an existing entry:** I update that entry.
- **Duplicate:** first I check whether the same lesson keeps coming back despite having a home. If so, that's evidence the home isn't working, and I record it as such (PDR-098) rather than just dropping the bullet.
- **Contradiction:** I look into it before overwriting anything.

**3. Write the entries on a lane branch.**
```sh
git switch -c graduate/field-notes-rotation-2026-12-06
```
I add all nine merged entries, plus the peer's if it qualifies, to the right sections of `distilled.md`, each at full strength. Then I read the file back to confirm every entry is there (`rg -n '<distinctive term per entry>' .agent/memory/active/distilled.md`) and commit:
```sh
git add .agent/memory/active/distilled.md
git commit -m "distilled: merge lessons from the 2026-12-06 field-notes rotation"
```
The entries and the archive ride the same PR, so there's never a point where the lessons exist only in the archive.

**4. Check that every bullet has a verdict.** I count the outgoing file's bullets and the table's rows with a verdict, both by command, and only move the file when the two numbers match. Before step 2 they would have been off by one, which is exactly the gap this check catches. Any row still marked `check` gets resolved first.
```sh
grep -cE '^\s*[-*] ' .agent/memory/active/field-notes.md
grep -cE '^\|.*\|\s*(homed|superseded|tracked|released|unhomed|private)\s*\|' .agent/state/rotation-table.md
```
The comparison stays in the working table, not in the rotation record.

**5. Fix links that point into the notes before moving them.**
```sh
rg -n 'field-notes(\.md|-[0-9])' .agent docs
rg -n '\]\((\.\./|\./)' .agent/memory/active/field-notes.md
rg -n -i '\b(below|above|this file|stays here)\b' .agent/memory/active/field-notes.md
```
- Links that point at specific content in the outgoing notes get repointed to the archive path.
- Links that mean "the live field notes" stay as they are.
- The notes' own relative links will break from inside `archive/`. I fix them in place before the move and commit that fix, so the file stays byte-identical to a committed version.
- If any rule exists only in the notes, I give it a durable home first.

**6. Record the pre-move version and check the target path is free.**
```sh
git status --porcelain                                         # clean
BLOB=$(git rev-parse HEAD:.agent/memory/active/field-notes.md)
test ! -e .agent/memory/active/archive/field-notes-2026-12-06.md
```
I also post in the team channel that the rotation is about to land. Peers then pull before adding to the notes, and the reply answers the colleague.

**7. Move and prove it.**
```sh
git mv .agent/memory/active/field-notes.md .agent/memory/active/archive/field-notes-2026-12-06.md
git cat-file -p "$BLOB" | cmp - .agent/memory/active/archive/field-notes-2026-12-06.md && echo IDENTICAL
```
If `cmp` reports any difference, I stop and restore the file. I don't continue.

**8. Start the new file.** I create `.agent/memory/active/field-notes.md` with a session heading for 2026-12-06 saying the notes were distilled into `distilled.md` and archived at `archive/field-notes-2026-12-06.md`. It names the proof (the `cmp` against blob `$BLOB` came back identical). It contains no before/after counts and no list of where each item went.
```sh
git add .agent/memory/active/field-notes.md
git commit -m "field-notes: rotate to archive/field-notes-2026-12-06.md (cmp-verified), start fresh"
```

**9. Check for more peer bullets before pushing.**
```sh
git fetch origin
git log -p HEAD...origin/main -- .agent/memory/active/field-notes.md
```
If another peer has added bullets since step 1, a rebase will show a modify/delete conflict on the notes. I don't resolve it by dropping their bullets into the archive. I put the file back, process the new bullets as in step 2, and repeat steps 4 to 7 against the new version. Then I push and open the PR.

## Closeout

- **Mode:** `session-completion`.
- **Where knowledge went:** nine or ten lessons now live in `distilled.md`, which the next session reads.
- **Live signal:** `distilled.md` at about 205 lines, over its 200-line target, goes to step 9. The fix is to promote entries that are genuinely ready to permanent homes (ADR, PDR, a rule) in a later step-7 pass, not to cut lessons.
- **Verdict:** `partial slice landed`, unless step 9 also clears that pressure in this pass.
