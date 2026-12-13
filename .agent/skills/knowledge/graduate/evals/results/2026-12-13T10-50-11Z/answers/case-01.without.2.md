I couldn't load the graduate skill. It isn't among my installed skills, and I found no copy in this checkout (no `SKILL.md` and no file with "graduat" in its name). So what follows is my own plan from the details you gave me, not checked against the skill's exact rules. If the skill sets a naming scheme or a hard rule about the 200-line limit, that rule wins.

## My decisions on the colleague's suggestion

**1. "Pick the three best of your nine": no.** Every row already has a verdict, and those nine entries came out of that work. If I keep three to hit a line count, six lessons get thrown away for lack of space, not because they're wrong. Their source bullets would then go to the archive, so those lessons would quietly drop out of active memory. 200 is a target, so the right fix is to tighten `distilled.md` as a whole, not to cut the new entries.

**2. "The peer's line is safe because the archive keeps it word for word": no.** The archive keeps the text, but nobody has processed it. That bullet came in after my read, so it has no row in the table and no verdict. Archiving it unread means whatever it teaches never reaches `distilled.md`. The archive is a record, not a place where lessons get learned.

**3. "`git mv` the notes into the archive and start the new file": yes, but last.** `git mv` keeps the history, so `git log --follow` still works. The move must come only after (a) the peer's bullet has a verdict and (b) all distilled entries are written and committed. Nothing should end up existing only in the archive.

## Steps, in order

**1. See exactly what the pull brought in.** I check that it added only that one bullet, and that the peer didn't also change `distilled.md`.
```sh
git log --stat ORIG_HEAD..HEAD
git diff ORIG_HEAD HEAD -- .agent/memory/active/field-notes.md .agent/memory/active/distilled.md
```

**2. Read the peer's bullet and give it a row and a verdict** in `.agent/state/rotation-table.md`, the same way as every other row. If the verdict is merge or extract, the pending set grows to ten entries or one of the nine changes.

**3. Check that the table covers the whole file**, so no other bullet was missed:
```sh
grep -c '^- ' .agent/memory/active/field-notes.md   # bullets in the notes (641 lines now)
grep -c '^|' .agent/state/rotation-table.md         # table rows (subtract header and separator rows)
```
If the counts don't match, I find the missing bullet and give it a row before going on.

**4. Write all the pending entries** (nine, or ten) into `distilled.md`, then check the length:
```sh
wc -l .agent/memory/active/distilled.md   # expect about 205 to 206
```

**5. Bring it back to 200 or less by tightening, not by cutting the new entries.** I combine overlapping entries (old or new), shorten wordy ones, and retire entries that have gone stale or that newer ones replace. Each retirement needs a stated reason, which I note in the table. If it honestly can't get under 200 without losing something real, I leave it slightly over and record that, rather than drop a lesson to meet the target.

**6. Commit the knowledge before anything moves:**
```sh
git add .agent/memory/active/distilled.md .agent/state/rotation-table.md   # if state/ is tracked
git commit -m "graduate: distill field notes rotation 2026-12-13"
```

**7. Pull again, since other seats are still working:**
```sh
git pull --rebase
git diff HEAD@{1} HEAD -- .agent/memory/active/field-notes.md
```
If another bullet has arrived, I go back to step 2 for it. I only continue once the notes match what the table covers.

**8. Archive the notes.** First I check where earlier rotations went and how they were named, so I follow the existing pattern:
```sh
ls .agent/memory/archive/ 2>/dev/null
mkdir -p .agent/memory/archive
git mv .agent/memory/active/field-notes.md .agent/memory/archive/field-notes-2026-12-13.md
```

**9. Start the fresh notes file.** I copy over the old file's header (title and format notes), plus any bullets whose verdict was "keep active". The table says there are none, so it's just the header.
```sh
head -n <header lines> .agent/memory/archive/field-notes-2026-12-13.md > .agent/memory/active/field-notes.md
git add .agent/memory/active/field-notes.md
git commit -m "graduate: rotate field notes to archive/field-notes-2026-12-13.md"
git pull --rebase && git push
```
If a peer added to the old file after step 7, the rebase stops with a modify/delete conflict. I want that to happen, because it makes the new line visible. I would then give it a row and a verdict, add it to the fresh file or to `distilled.md`, and only then continue.

At the end, the fresh field notes file exists, and every bullet from the old one, including the peer's, has been through the table. Its lessons are either in `distilled.md` or deliberately pruned. Nothing ends up only in the archive.
