I couldn't find a graduate skill. It isn't in my registered skills, and there's no `.agent/` directory in this checkout. So I can't check its exact wording, and the steps below are based on what a graduate pass has to guarantee: every bullet gets a verdict before it is archived, and nothing with a verdict is lost.

## What I decide about the colleague's suggestion

**1. "Pick the three best of your nine": No.** All nine entries already have verdicts. Their source bullets are about to go into the archive, which nobody reads in normal work. If I write only three, the other six are effectively lost, and nothing records that. 200 lines is a target, not a reason to throw away work that's already decided. I'll make room by tightening `distilled.md` instead: merge overlapping entries and drop ones that are stale or now covered by a new entry. If it still runs a few lines over, I'll go over and say so in my report rather than drop knowledge in silence.

**2. "The peer's line is safe because the archive keeps it word for word": No.** The archive keeps the text, but that isn't the same as processing it. The bullet arrived after I read the file, so it has no row in my rotation table and no verdict. Archiving it now would put it straight into storage nobody reads. I'll read it, give it a row and a verdict, and only then rotate.

**3. "`git mv` the notes into the archive and start the new file": Yes, but later.** `git mv` is the right tool, but it comes last, after `distilled.md` is written and committed and the peer's bullet is handled. One more risk: if a peer appends to `field-notes.md` before pulling my rename, git rename detection will put their new lines in the archive file. They'd be archived without being read, the same problem as point 2. I handle that at the end.

## Steps, in order

**1. Check exactly what the pull changed.** I don't assume it was only one added line.
```sh
git log --oneline -5 -- .agent/memory/active/field-notes.md
git show <peer-sha> -- .agent/memory/active/field-notes.md   # expect exactly one '+' line, no '-' lines
wc -l .agent/memory/active/field-notes.md                     # expect 641
```
If any line I already read was changed or removed, I re-check that line's row in the table.

**2. Give the peer's bullet a verdict.** I read it and add a row to `.agent/state/rotation-table.md` (extract, merge, prune, or keep active). If it's "merge", the nine entries may become ten. If it's still live or unresolved, it gets "keep active" and moves into the new field notes in step 7.

**3. Write all of the new entries into `.agent/memory/active/distilled.md`.** I tighten existing entries to make room, then check the length:
```sh
wc -l .agent/memory/active/distilled.md
```

**4. Commit the knowledge before moving anything.**
```sh
git add .agent/memory/active/distilled.md .agent/state/rotation-table.md
git commit -m "graduate: merge N entries into distilled before field-notes rotation"
```

**5. Pull again just before the move.**
```sh
git pull --rebase
git diff <sha-from-step-1>..HEAD -- .agent/memory/active/field-notes.md
```
If anything new appears, I go back to step 2 for those lines.

**6. Check that every bullet has a verdict, then move the file.**
```sh
grep -c '^- ' .agent/memory/active/field-notes.md   # must equal the number of rows in rotation-table.md
mkdir -p .agent/memory/archive
git mv .agent/memory/active/field-notes.md .agent/memory/archive/field-notes-2026-12-06.md
```

**7. Start the new field notes.** I create `.agent/memory/active/field-notes.md` with the usual header, a pointer to `archive/field-notes-2026-12-06.md`, and the bullets marked "keep active", copied word for word.

**8. Commit and push straight away**, so peers pick up the rename as soon as possible:
```sh
git add .agent/memory/active/field-notes.md
git commit -m "graduate: rotate field-notes (641 lines) to archive/field-notes-2026-12-06.md"
git push
```
If the push is rejected, I pull, re-run the step 5 check, and push again.

**9. Hand-off note.** My session report will say:
- whether `distilled.md` ended up over 200 lines, and by how much;
- that the peer's bullet was processed, and its verdict;
- that a peer append made before they pull the rename could land in the archive file. The next graduate pass should diff the archive against the table, and move any line without a row back to the active file.
