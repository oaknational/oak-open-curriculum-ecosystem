**Mode: `session-completion`.** This is the close-of-day pass the checkpoint's gate sent me to. The working table at `.agent/state/rotation-table.md` lets me check my reasoning; it is not a record of what happened. The commit and the homes it writes are that record.

## The colleague's suggestion, part by part

| Part | Decision | Why |
|---|---|---|
| "Pick the three best of your nine so distilled stays under 200" | **Rejected.** All nine go in at full weight. | Each of the nine already has a verdict that it changes behaviour. The skill forbids shrinking or dropping lessons to fit a budget. The 200-line target is a warning signal, not a cap. If `distilled.md` ends up past 200 lines, I flag it for step 9. The right fix is to move stable entries up to permanent homes, never to discard six lessons. |
| "`git mv` the notes into the archive and start the new file" | **Accepted, with conditions.** `git mv` is the right tool, but it runs last. | The archive only takes fully processed material. Before the move: the peer's bullet has a verdict, the nine entries are written and read back, the bullet count matches the table's row count, and pointers into the file are checked. After the move, `cmp` proves the archive matches byte for byte. The archive goes in the same commit as the `distilled.md` writes, never ahead of them. |
| "The peer's line is safe because the archive keeps it word for word" | **Rejected.** | Keeping the words is not the same as processing them. The skill names this exact case: a word-for-word archive keeps the peer's entry, but my pass never read it. Archiving it unread would leave a lesson nobody has processed, filed as if it had been. I read it and give it a verdict before anything moves. |

## What I do, in order

**1. Look at exactly what the pull changed** (the peer may have changed more than one line):
```sh
git log --stat ORIG_HEAD..HEAD
git diff ORIG_HEAD HEAD -- .agent/memory/active/field-notes.md
git diff ORIG_HEAD HEAD -- .agent/memory/active/distilled.md
```
I check that the field-notes change is exactly one added bullet and that nothing else was edited or removed. I also check whether the commit touched `distilled.md` or any doctrine file. If it did, I re-check the nine merges against the new text before writing them.

**2. Process the peer's bullet myself.** I read it and add one row to the rotation table. Then I search for an existing home. The search covers `.agent` and `docs`, leaving out buffers, archives, state, experience, reports and research. It starts with a term I know is present, as a control:
```sh
rg -n -i -e '<known-present control term>' -e '<short distinctive term 1>' -e '<term 2>' .agent docs \
  -g '!.agent/memory/active/field-notes.md' -g '!**/archive/**' -g '!.agent/state/**' \
  -g '!.agent/experience/**' -g '!.agent/reports/**' -g '!.agent/research/**'
```
I read any likely homes the search turns up, and I also search for the subject the lesson is about. Then the bullet gets a verdict: homed, superseded, tracked, released, unhomed, private or check.
- If it is unhomed and changes behaviour, it becomes a tenth `distilled.md` entry.
- If it repeats a lesson that is already homed, that repetition is evidence the home isn't working. I note it as recurrence evidence (PDR-098) rather than skipping it as a quiet duplicate.

**3. Write all the merges into `distilled.md`.** That is the nine, plus a tenth if step 2 produced one. I work on a lane branch, as an anchored script run dry first and then applied:
```sh
git switch -c graduate/field-notes-rotation-2026-12-06
# apply the merges to .agent/memory/active/distilled.md (dry run, then apply)
git diff .agent/memory/active/distilled.md
```
Then I read the changed sections back to confirm each entry is there and says what it should.

**4. Run the prune step on `distilled.md` (step 6c).** I remove only entries I have confirmed, by reading the permanent doc, are already captured there. If the file is still over 200 lines after that, it stays over. I check the zone with:
```sh
pnpm practice:fitness:informational
```
Anything over target is reported as a signal for step 9, not trimmed now.

**5. Check that the counts agree before moving anything:**
```sh
grep -cE '^[[:space:]]*[-*] ' .agent/memory/active/field-notes.md
grep -cE '^\| ' .agent/state/rotation-table.md   # minus header and separator rows
```
I move only if the two numbers match, which should be the original count plus the peer's bullet. If they differ, I stop and find the bullet without a row. This comparison stays in the working table; it does not go into the rotation record.

**6. Check pointers into the file before moving it:**
```sh
rg -n 'field-notes' .agent docs -g '!**/archive/**'
```
Pointers to the live file by name stay valid, because a new file with the same name replaces it. Pointers to specific entries are changed to point at the archive path. I also confirm nothing important was recorded only in the field notes.

**7. Last check for another peer commit, then archive and prove the copy:**
```sh
git fetch && git log HEAD..@{u} -- .agent/memory/active/field-notes.md   # must be empty; else back to step 1
git status --porcelain .agent/memory/active/field-notes.md               # must be clean
ls .agent/memory/active/archive/ | grep 2026-12-06                       # never overwrite; letter suffix if taken
git mv .agent/memory/active/field-notes.md .agent/memory/active/archive/field-notes-2026-12-06.md
git show HEAD:.agent/memory/active/field-notes.md | cmp - .agent/memory/active/archive/field-notes-2026-12-06.md && echo IDENTICAL
```
Here `HEAD` is the commit after the pull, so the proof includes the peer's line.

**8. Start the new field notes.** I create a new `.agent/memory/active/field-notes.md` with the same frontmatter as the old one and a session heading for today's rotation. The heading says the notes were archived to `archive/field-notes-2026-12-06.md`, that `cmp` against the committed blob proved the copy, and that the merges went into `distilled.md`. It contains no disposition ledger and no counts. Then:
```sh
git add .agent/memory/active/
git commit -m "graduate: rotate field notes 2026-12-06; merge distilled entries"
```
The `distilled.md` homes and the archive land together in this one commit. Pushing it and opening the PR goes through the normal review flow, which I confirm before doing.

## Closeout
- **Verdict: `partial slice landed`.** The rotation is finished: all of the notes, including the peer's bullet, were read, merged and archived with proof, and the new file exists.
- **Still open:** if `distilled.md` ends up over its 200-line target, that goes to step 9. The fix there is to move stable entries up to permanent homes (step 7), not to cut them. The rest of the deep pass (steps 7, 8 and 9) is not done and stays open for the next consolidation.
