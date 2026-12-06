I'm running this as a **`session-completion`** pass under the graduate skill. I haven't run anything here. What follows is the sequence I would run, from where the pass stands now until the fresh field notes file exists.

## The colleague's suggestion, part by part

**1. "Pick the three best of your nine so distilled stays under 200": rejected.**
All nine entries get written in full. The skill says capture is never limited by fitness. Trimming new insight or dropping entries to make room is on its "never valid" list, and the 200-line figure is a signal to refine the file, not a limit. The merge has already judged each of the nine to be a new or sharper lesson. Dropping six of them would leave those lessons only in an archive, where nobody reads them while making a decision. If distilled ends up over 200 lines, I report that as fitness pressure. The fix is to move settled entries out of distilled into permanent homes, not to cut lessons.

**2. "`git mv` the notes into the archive": accepted, but only after two checks.**
- The archive is for material that has been fully processed. The move only happens once the number of bullets in the file matches the number of rows with a verdict in my working table.
- I prove the move byte for byte with `cmp` against the committed file before the fresh file is started.

**3. "The peer's line is safe because the archive keeps it word for word": rejected as a reason.**
A word-for-word archive keeps the peer's text, but my pass never read it, so the lesson in it was never extracted or merged. The skill names this exact case. The peer's bullet is processed like every other bullet before anything moves. If I couldn't process it, the file would go to `unconsolidated/`, not `archive/`.

## Steps, in order

**1. Confirm the starting state and isolate what the pull added.**
```sh
git status --short .agent/memory/active/
git log --oneline ORIG_HEAD..HEAD
git diff --stat ORIG_HEAD HEAD
git diff ORIG_HEAD HEAD -- .agent/memory/active/field-notes.md
```
`ORIG_HEAD` is the commit I read the field notes at. The `--stat` line shows whether the peer's commit also touched `distilled.md` or anything else I'm about to edit. If it did, I read those changes before going further.

**2. Read the peer's bullet and give it a verdict.**
I add one row for it to `.agent/state/rotation-table.md`, using the same verdict words as the other rows. If the verdict would be "unhomed", I first search the doctrine for a home:
```sh
rg -n -i '<control term known to exist>|<short distinctive term 1>|<term 2>' .agent docs \
  -g '!**/archive/**' -g '!.agent/state/**' -g '!.agent/memory/active/field-notes.md' \
  -g '!.agent/memory/active/distilled.md' -g '!.agent/experience/**' -g '!.agent/reports/**' -g '!.agent/research/**'
```
Then I read the likely homes that search points to. The result is one of three outcomes:
- it's a duplicate of something already homed;
- it becomes a tenth distilled entry, or sharpens one of the nine;
- it goes to the pending-graduations register.

**3. Check that the bullet count and the verdict count agree.**
```sh
grep -cE '^[[:space:]]*[-*] ' .agent/memory/active/field-notes.md
grep -cE '^\| ' .agent/state/rotation-table.md   # minus header + separator rows
```
Before step 2 these would have been one apart, and that gap is the peer's line. I don't move anything until they're equal. The comparison stays in the working table; it doesn't go into the rotation record.

**4. Write all the distilled entries at full weight.**
That's the nine, plus a tenth if step 2 produced one. Each goes into the section of `distilled.md` it belongs in, not as a block at the end, and each is one or two specific lines. Then I read the file back to confirm every entry is there; that read is the check before archiving. Finally:
```sh
wc -l .agent/memory/active/distilled.md
pnpm practice:fitness:informational
```
I expect about 205–215 lines, which is the "soft" zone. I record that as pressure for the fitness step: distilled entries that are settled and have a natural permanent home should graduate into those homes. I don't trim anything.

**5. Commit the homes before the archive move.**
The distilled entries must land before, or together with, the archive move. Otherwise there's a window where no committed state holds those lessons.
```sh
git add .agent/memory/active/distilled.md   # + any register/home edit from step 2
git commit -m "distilled: merge field-notes rotation entries (incl. peer bullet <sha>)"
```

**6. Check for stale pointers before the move.**
```sh
rg -n 'field-notes' .agent docs -g '!**/archive/**'
```
The live path stays the same, but anything pointing at a section or line of the outgoing text now needs to point at the archive file. I fix any such references first.

**7. Make sure the archive name is free, then move and prove it.**
```sh
ls .agent/memory/active/archive/field-notes-2026-12-06*   # if taken, use -2026-12-06b
git diff --quiet HEAD -- .agent/memory/active/field-notes.md   # file must equal HEAD (incl. peer line)
git mv .agent/memory/active/field-notes.md .agent/memory/active/archive/field-notes-2026-12-06.md
git show HEAD:.agent/memory/active/field-notes.md | cmp - .agent/memory/active/archive/field-notes-2026-12-06.md && echo IDENTICAL
```
If `cmp` reports any difference, I stop. Nothing new gets written until it passes.

**8. Start the fresh file.**
I create a new `.agent/memory/active/field-notes.md` whose heading records:
- that a distillation happened on 2026-12-06;
- the archive path;
- that it was processed through the peer's commit `<sha>`;
- the `cmp` proof.

It contains no ledger of which item went where.
```sh
git add .agent/memory/active/field-notes.md
git commit -m "field-notes: rotate to archive/field-notes-2026-12-06.md (cmp-identical); start fresh"
```

**9. Check once more before pushing.**
```sh
git pull --rebase
```
If another peer added a bullet in the meantime, it will show up as a rename/modify conflict. That bullet goes into the **fresh** file and gets read like any other. It doesn't go into the archive, which must stay byte-identical to what was processed.

## Closeout

- **Verdict:** `partial slice landed`.
- **What was rotated:** the full field notes, including the peer's bullet, now with verdicts. All extracted lessons are in `distilled.md`.
- **Still open:** `distilled.md` is likely over its 200-line target. The next action is to graduate settled distilled entries into their permanent homes, not to trim the file.
