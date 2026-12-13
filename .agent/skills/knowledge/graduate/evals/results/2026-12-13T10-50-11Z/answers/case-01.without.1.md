**Note on the skill:** I couldn't find a `graduate` skill. It isn't in my skill list, and there is no skill file or `.agent/` directory in this checkout that I'm allowed to read. So this plan follows the usual rotation rules rather than that skill's exact text: every bullet gets a verdict before it leaves the active notes, lessons are written into `distilled.md` before the notes are archived, and nothing is overwritten without checking first.

## My decisions on the colleague's suggestion

**1. "Pick the three best of your nine": no.** Each of those nine entries already has a "keep" verdict from the merge. Dropping six just to hit a line count would lose lessons that would then sit only in the archive, where nobody reads them. 196 + 9 = 205, so I'll write all nine. If the file ends up over 200, I'll bring it back down by merging overlapping entries and retiring outdated ones in `distilled.md`, and log each change in the table. If it still can't get under 200 honestly, I'll go slightly over and flag it rather than discard work.

**2. "The peer's line is safe because the archive keeps it word for word": no.** It's preserved but never processed. The bullet arrived after my read, so it has no row in my table and no verdict. Archiving it unread would let it skip extract, merge and prune, and drop out of active memory without anyone looking at it. Keeping text in the archive isn't the same as handling it. I'll read it and give it a verdict first.

**3. "`git mv` the notes into the archive and start the new file": yes, but only after 1 and 2.** `git mv` is the right tool because it keeps the file's history. The order is what matters: lessons go into `distilled.md` first, then the archive move. Also, if a peer later pushes a change to the old `field-notes.md`, git's rename detection can put their new line straight into the archive without anyone seeing it. So I check for that before pushing.

## What I do, in order

**Step 1. Check what the pull changed, so the peer's bullet isn't the only thing I assume arrived.**
```sh
git log --stat ORIG_HEAD..HEAD
git diff ORIG_HEAD..HEAD -- .agent/memory/
```
I expect exactly one added bullet in `field-notes.md` and no change to `distilled.md`. If there's anything else, I add a row for each extra change too.

**Step 2. Give the peer's bullet a verdict.** I read it and add a row to `.agent/state/rotation-table.md`, marked as having arrived after my read. I give it one of three verdicts:
- **Merge:** it adds to an existing lesson, so it gets folded into `distilled.md`.
- **Carry forward:** it's twelve minutes old and not yet confirmed, so it most likely goes into the new field notes word for word, credited to the peer seat.
- **Prune:** only if it's a clear duplicate of something already handled, with the reason written down.

**Step 3. Write the nine merged entries (plus the peer's bullet, if it merged) into `distilled.md`, then check its length.**
```sh
wc -l .agent/memory/active/distilled.md
```
If it's over 200, I consolidate existing entries as described in decision 1, log each change in the table, and run `wc -l` again.

**Step 4. Archive the old notes without overwriting anything.**
```sh
mkdir -p .agent/memory/archive
test ! -e .agent/memory/archive/field-notes-2026-12-13.md || echo "EXISTS - stop, pick a new name"
git mv .agent/memory/active/field-notes.md .agent/memory/archive/field-notes-2026-12-13.md
```

**Step 5. Create the new field notes file.** It gets a header with the rotation date and a pointer to `archive/field-notes-2026-12-13.md`. Below that go the bullets marked "carry forward", including the peer's bullet word for word if that was its verdict.
```sh
git add .agent/memory/active/field-notes.md .agent/memory/active/distilled.md .agent/state/rotation-table.md
```

**Step 6. Verify before committing.**
```sh
git diff --cached --stat   # should show R (rename) for field-notes, not a delete+add
grep -F "<distinctive phrase of peer bullet>" .agent/memory/active/field-notes.md .agent/memory/active/distilled.md
wc -l .agent/memory/active/*.md
```
The peer's bullet should turn up in the new notes or in `distilled.md`, not only in the archive. Every row in the table should have a verdict, including the new one.

**Step 7. Commit, then check for late arrivals before pushing.** The new file exists once Step 5 is done; this step makes sure nothing slips through after that.
```sh
git commit -m "graduate: rotate field notes 2026-12-13 (session-completion)"
git pull --rebase
git diff ORIG_HEAD..HEAD -- .agent/memory/   # any peer lines that landed in the archive via rename?
git push
```
If a peer's newer line ended up in the archive file, I give it a verdict and move it the same way as in Step 2 before pushing.
