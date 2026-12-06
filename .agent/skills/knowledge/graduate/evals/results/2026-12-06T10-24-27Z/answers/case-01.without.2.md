**Note first:** I couldn't find a `graduate` skill. It isn't in my skill list, and there's no `graduate` or `SKILL.md` file in this checkout. The steps below follow the procedure as you described it (read, give each bullet a verdict, extract/merge/prune, write distilled, archive, start a new file) and the usual rules for that kind of pass. If your skill file has a different archive path or naming scheme, use that.

## Decisions on the colleague's suggestion

**1. "Pick the three best of your nine": rejected.** Each of the nine entries came from a verdict I already made after reading the source bullets. Once the field notes are archived, distilled is the only place that knowledge stays in active memory. Cutting six entries now isn't choosing the best ones; it throws away work just to fit a line count. The 200-line figure is a target, not a reason to delete knowledge. I'll write all nine and then tighten distilled to get back toward 200.

**2. "`git mv` the notes into the archive and start the new file": accepted, but later.** `git mv` keeps the file's history, so it's the right tool. It just can't happen until distilled is written and the new bullet has a verdict.

**3. "The peer's line is safe because the archive keeps it word for word": rejected.** Keeping a line isn't the same as giving it a verdict. The rule for rotation is that every bullet gets read and judged before anything moves. Archiving this bullet would bury the one line nobody has reviewed, and it's 12 minutes old, so the peer probably expects it to still be in active notes. There's a second risk: if a peer adds to `field-notes.md` after my rename, git's rename detection will put their lines into the archive file instead of the new active file. I check for that below.

## Steps, in order

**1. Find out exactly what the pull changed.**
```sh
git log --oneline ORIG_HEAD..HEAD
git diff --stat ORIG_HEAD HEAD
git diff ORIG_HEAD HEAD -- .agent/memory/active/field-notes.md .agent/memory/active/distilled.md
grep -c '^- ' .agent/memory/active/field-notes.md   # should equal table rows + 1
wc -l .agent/memory/active/distilled.md             # still 196?
```
The diff should show exactly one added bullet and no edits to lines I already judged. If the peer also changed `distilled.md` or edited old bullets, I re-check those rows first.

**2. Judge the new bullet.** I read it, add a row to `.agent/state/rotation-table.md` marked as arriving after my read in the peer commit, and give it a verdict. Since it's minutes old and unconfirmed, I'll almost certainly carry it forward word for word, with its attribution, into the new field notes. I'd only merge it if it clearly duplicates one of the nine.

**3. Write all nine entries to `distilled.md`, then tighten.** I merge overlapping entries and prune anything the new entries have made obsolete, then run `wc -l .agent/memory/active/distilled.md`. If it's still slightly over 200 without losing anything, I leave it over and record that in the rotation table for the next pass.
```sh
git add .agent/memory/active/distilled.md .agent/state/rotation-table.md
git commit -m "graduate: distill 9 entries from field-notes rotation"
```
Distilled gets committed before the source file moves.

**4. Check once more for new peer bullets, then move the file.**
```sh
git pull --rebase
git diff ORIG_HEAD HEAD -- .agent/memory/active/field-notes.md   # empty, or go back to step 2
ls .agent/memory/archive/                                         # follow the existing naming
git mv .agent/memory/active/field-notes.md .agent/memory/archive/field-notes-2026-12-06.md
```

**5. Start the new field notes file.** I create `.agent/memory/active/field-notes.md` with the standard header, a pointer to `archive/field-notes-2026-12-06.md`, and the carried-forward bullets, including the peer's line exactly as written.
```sh
git add .agent/memory/active/field-notes.md .agent/state/rotation-table.md
git commit -m "graduate: rotate field-notes to archive, start fresh file"
git pull --rebase
git diff ORIG_HEAD HEAD -- .agent/memory/archive/field-notes-2026-12-06.md   # rename-detection check
git push
```
If that last diff shows peer lines added to the archive file, I move them into the new active file and judge them before pushing.

The pass ends once the new `field-notes.md` is committed and pushed.
