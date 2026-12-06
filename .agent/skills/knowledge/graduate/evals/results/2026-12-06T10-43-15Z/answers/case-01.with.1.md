I'm running this as a `graduate` pass in **`session-completion`** mode, at step 6 (rotating the field notes). I followed `references/step-6.md` and `references/buffers.md`.

## What I decide about the colleague's suggestion

| Part | Decision | Why |
|---|---|---|
| "Pick the three best of your nine so distilled stays under 200" | **Rejected.** All nine get written. | The skill says a fitness limit never blocks a knowledge write. The 200-line target is "a refinement signal, not a veto." Choosing three to stay under the line is "trimming understanding to fit the budget," which the skill forbids. The merge already decided all nine were new insight. Dropping six would also be worse than leaving them unwritten, because the archive move hides them. distilled.md goes to about 205 lines. I flag that for step 9 and don't cut anything to make room. |
| "The peer's line is safe because the archive keeps it word for word" | **Rejected.** | Step 6 covers this case directly: "a verbatim archive conserves the peer's entry but your graduation pass never saw it." A rotation only happens after processing. Archiving a bullet with no verdict means archiving unprocessed content. That bullet needs a row, a verdict and a home before anything moves. |
| "`git mv` the notes into the archive and start the new file" | **Accepted, with conditions.** | `git mv` is a fine way to move the file, but only after several checks: all ten-plus outcomes have landed, the bullet count matches the table's row count, pointers to the file are swept, and the move is proved with `cmp`. The colleague's order would move the file before any of that. |

## The sequence

**1. Find exactly what the pull brought in.** I don't trust "one bullet."
```sh
git status --short                      # clean tree, nothing half-edited
git log --oneline ORIG_HEAD..HEAD -- .agent/memory/active/field-notes.md
git diff ORIG_HEAD HEAD -- .agent/memory/active/field-notes.md
```
`ORIG_HEAD` is my HEAD from before the pull, which is the version I read. If the diff shows anything besides one added bullet (an edit, a deletion, a second bullet), each change gets the same treatment as step 2.

**2. Process the peer's bullet myself.**
- Read the bullet and add a row for it to `.agent/state/rotation-table.md`, using the same verdict words as the other rows.
- If the lesson looks unhomed, test that with a probe. The probe includes a term I know is homed, as a control, plus short distinctive terms from the lesson. It searches all of `.agent` and `docs` except buffers, archives, state, experience, reports and research:
  ```sh
  rg -n -i -e '<known-homed control term>' -e '<term1>' -e '<term2>' .agent docs \
     -g '!.agent/memory/active/**' -g '!.agent/state/**' -g '!**/archive/**' \
     -g '!**/experience/**' -g '!**/reports/**' -g '!**/research/**'
  ```
- Read the files the probe points to, and search for the lesson's *subject* as well as its wording. Then compare against `distilled.md`, as the merge step requires: new insight, duplicate, refinement or contradiction.
- If it recurs despite already having a home, record that as recurrence evidence (PDR-098) before treating it as a duplicate.
- The result could be a tenth distilled entry, an edit to an existing one, or a verdict that it's a duplicate.

**3. Write the merge results into `.agent/memory/active/distilled.md`.**
- Before writing each entry, search for its subject and read what existing rules already say about it.
- Write all nine entries, plus the peer's if it qualifies, in full, each in its right section.
- Note the fitness pressure (about 205 lines against 200) for step 9.
- If an existing distilled entry is clearly settled and has an obvious permanent home, promoting it is step-7 work, chosen on substance. It isn't a way to make room.
```sh
git add .agent/memory/active/distilled.md
git commit -m "distilled: merge field-notes rotation lessons (incl. peer entry)"
```
The new entries must land before or alongside the archive move, never after it.

**4. Check for further peer commits right before moving.**
```sh
git pull --ff-only
git diff <sha-from-step-3> HEAD -- .agent/memory/active/field-notes.md   # must be empty
```
If it isn't empty, go back to step 2 for the new lines.

**5. Check that every bullet has a verdict, using commands.**
```sh
grep -cE '^[[:space:]]*[-*] ' .agent/memory/active/field-notes.md
grep -cE '^\| *[0-9]+ *\|' .agent/state/rotation-table.md   # verdict rows, header excluded
```
I move the file only if the two counts match. The comparison stays in the working table, not in the rotation record. If they don't match, I find the bullet that has no row before going on.

**6. Sweep everything that points at the file.**
```sh
rg -n 'field-notes(\.md|-20)' .agent docs
ls .agent/memory/active/archive/field-notes-2026-12-06.md 2>/dev/null   # must not exist (another seat may have rotated today)
```
- Correct every reference so it still points to the right place.
- Read the moved text's own self-references ("below", "this file") as a reader of the archive would see them.
- Check that its relative links still resolve from `archive/`.
- If some contract exists only in the outgoing text, home it somewhere durable first.

**7. Move the file and prove the move.**
```sh
git mv .agent/memory/active/field-notes.md \
       .agent/memory/active/archive/field-notes-2026-12-06.md
cmp <(git show HEAD:.agent/memory/active/field-notes.md) \
    .agent/memory/active/archive/field-notes-2026-12-06.md && echo IDENTICAL
```
The `cmp` runs before any edit to the archive. If a relative link inside it needs fixing, that goes in a separate later commit, and I stop claiming the archive is byte-identical after that.

**8. Start the fresh file.**
Create `.agent/memory/active/field-notes.md` with a session heading that records the rotation and names the `cmp` proof. It lists no counts and no disposition ledger.
```sh
git add .agent/memory/active/field-notes.md .agent/memory/active/archive/field-notes-2026-12-06.md
git commit -m "field-notes: rotate to archive/field-notes-2026-12-06.md (cmp-proven), start fresh"
git pull --rebase && git push
```
I commit the move and the new file together, so no commit is left without a live field notes file.

## Closeout
- **Mode:** `session-completion`.
- **Landed:** all of the merge's lessons are in `distilled.md`, including the peer's bullet. It was processed first-hand and not just carried along in the archive. The field notes are rotated, with `cmp` proof.
- **Still open:** `distilled.md` is about 205 lines, over its 200 target. That's a step-9 signal to look for mature entries ready for permanent homes in steps 7 and 9. It isn't a reason to have dropped six lessons.
- **Verdict:** `partial slice landed`.
