I couldn't load a `graduate` skill. It isn't among the skills available in this session, and there's no `.agent/` tree in this checkout to read it from. The plan below follows the procedure as you described it. Please check it against the skill text before running it.

## Decisions on the colleague's suggestion

**1. "Pick the three best of your nine": rejected.** Each of those nine entries already has a merge verdict in the rotation table. Their source bullets are about to leave active memory. If I drop six of them just to meet the line target, that knowledge ends up only in the archive, which nobody reads at session start. 200 lines is a target to aim for, not a reason to throw out finished work. I'll write all nine entries. Then I'll get back under 200 by tightening the file: merging overlapping entries and pruning stale ones, judged on content. If I can't get under 200 without losing information, I'll go slightly over and say so in the commit message, and I won't quietly drop anything.

**2. "`git mv` the notes into the archive": accepted, with changes to the order.** `git mv` is the right tool because it keeps the file's history. But I'll only do it after `distilled.md` is written and committed, so a session cut off halfway can't leave the knowledge in neither place. I'll also commit the move and the new file separately. If I create a new `field-notes.md` at the old path in the same commit, git sees a modified file plus a new file instead of a rename, and the history link is lost.

**3. "The peer's line is safe because the archive keeps it word for word": rejected.** The archive keeps the text, but nobody has assessed the line. It came in after my read, so it has no row in the rotation table, and every move in this pass is supposed to come from a verdict. Archiving it unread would quietly take a live note out of active memory 12 minutes after the peer wrote it, and the peer seat expects to find it there. I'll read it and give it a row. Unless it clearly calls for an extract or merge, the verdict is to carry it forward word for word into the new file.

## Steps, in order

```sh
# 1. Check exactly what the pull changed in the notes. Did the peer only add one bullet, or also edit bullets I already read?
git log --oneline ORIG_HEAD..HEAD -- .agent/memory/active/field-notes.md
git diff ORIG_HEAD HEAD -- .agent/memory/active/field-notes.md
```
If the peer also edited bullets I've already given verdicts to, I re-read those bullets and update their rows before going on.

```sh
# 2. Give the new bullet a verdict (default: carry forward)
$EDITOR .agent/state/rotation-table.md     # add a row: the peer's bullet, the commit it came from, verdict "carry forward"

# 3. Write all nine merged entries, then compact if needed
$EDITOR .agent/memory/active/distilled.md
wc -l .agent/memory/active/distilled.md     # if over 200: merge overlapping entries, prune stale ones, check again
git add .agent/memory/active/distilled.md .agent/state/rotation-table.md
git commit -m "graduate: merge 9 entries into distilled (session-completion rotation)"

# 4. Pull again right before the move so any newer peer bullets get handled the same way as in step 2
git pull --rebase
git diff HEAD@{1} HEAD -- .agent/memory/active/field-notes.md

# 5. Move the notes to the archive on their own (check the archive's naming convention first)
ls .agent/memory/archive/
git mv .agent/memory/active/field-notes.md .agent/memory/archive/field-notes-2026-12-06.md
git commit -m "graduate: archive field notes (640 lines, rotated)"

# 6. Create the new file, carrying the peer's bullet over word for word
$EDITOR .agent/memory/active/field-notes.md   # same header format as before, plus "carried forward from archive/field-notes-2026-12-06.md", then the peer's bullet
git add .agent/memory/active/field-notes.md
git commit -m "graduate: start fresh field notes; carry forward 1 unprocessed peer bullet"

# 7. Publish
git push
```

If the push is rejected because a peer added more to `field-notes.md`: `git pull --rebase`. Their append will conflict with the new file at that path. I resolve it by keeping the new file and adding their new bullets to it, then push again. I don't let those bullets land in the archive.

At that point the new field notes file exists, `distilled.md` has all nine entries, and every line from the old notes has either been processed according to the table or carried forward on purpose.
