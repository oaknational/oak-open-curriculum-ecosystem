The graduate skill isn't available to me here. It isn't in my skill list, and there's nothing under `.agent/` in this checkout. I can't load its exact rules, such as the archive path convention, so what follows is the procedure I'd use for a graduate rotation. Wherever the skill sets a convention I don't know, I mark it.

## The colleague's suggestion

**1. "Pick the three best of your nine": rejected.**
The nine entries aren't nine candidates competing for space. Each one is the result of a merge verdict I already made. The field-note bullets they came from are about to leave the active file, so if I drop six entries, that knowledge survives only in the archive, which nobody reads. The 200-line limit is a target for the size of distilled, not a reason to throw out consolidated knowledge. I write all nine. Then I bring distilled back under 200 by tightening what's already in it: merging overlapping entries and pruning ones that have been superseded. If I can't get there in this pass, I go over the limit, record that, and schedule a compaction of distilled.

**2. "`git mv` the notes into the archive": rejected. I copy instead.**
Other seats are appending to `field-notes.md` in their own checkouts right now. If I rename the file, git's rename detection will quietly apply their next append to the *archive* file when they merge. Their new notes would end up retired without anyone noticing. If I copy the file to the archive and rewrite `field-notes.md` in place, the path stays the same. A peer's later append then either merges cleanly or shows up as a visible conflict in the active file, and both are safe outcomes.

**3. "The peer's line is safe because the archive keeps it word for word": rejected.**
Keeping the text and processing the bullet are different things. The bullet came in after my read, so it has no row and no verdict in my rotation table. Archiving it would retire a note nobody reviewed, twelve minutes after its author wrote it and probably while it still matters to them. The rotation should only retire bullets that were read and given a verdict. It's one bullet, so I read it and give it a verdict.

## What I do, in order

**1. Look at exactly what the pull brought in.**
```sh
git log --oneline ORIG_HEAD..HEAD -- .agent/memory/active/field-notes.md
git diff ORIG_HEAD HEAD -- .agent/memory/active/field-notes.md
```
I confirm it's one added bullet and that no existing bullet was edited. If one was, that row's verdict needs another look.

**2. Add the peer's bullet to the rotation table with a verdict.**
I append a row to `.agent/state/rotation-table.md` marked "arrived after read, via pull of <sha>."
- If it's still live, which is likely for something written twelve minutes ago, the verdict is **carry forward** into the fresh file.
- If it's clearly ready to graduate, it becomes a tenth entry for distilled, or merges into one of the nine.

**3. Write the distilled entries before anything is retired.**
I add all nine (or ten) entries to `.agent/memory/active/distilled.md` first. If I'm interrupted after this step, the source bullets still exist, and the worst case is some duplication rather than lost knowledge.
```sh
wc -l .agent/memory/active/distilled.md   # expect roughly 205
```
If it's over 200, I merge overlapping entries and prune superseded ones in distilled, and log each change in the rotation table. If it's still over after that, I leave it over, note the overage, and don't drop merged content.

**4. Check once more for new peer lines just before cutting over.**
```sh
git fetch
git diff HEAD origin/main -- .agent/memory/active/field-notes.md
```
If anything new has arrived, I pull it and repeat step 2 for those bullets.

**5. Archive by copying, then verify the copy.**
The path below is a placeholder; I'd use the skill's or repo's convention if one exists.
```sh
ls .agent/memory/archive/ 2>/dev/null        # look for an existing naming convention
mkdir -p .agent/memory/archive
cp .agent/memory/active/field-notes.md .agent/memory/archive/field-notes-2026-12-06.md
cmp .agent/memory/active/field-notes.md .agent/memory/archive/field-notes-2026-12-06.md
```
`cmp` should print nothing, which means the two files are byte-identical.

**6. Rewrite `field-notes.md` in place.**
The fresh file gets its standard header, a pointer to the archive file, and every bullet with a carry-forward verdict, including the peer's bullet if that was its verdict. At this point the fresh field notes file exists.

**7. Commit everything in one go and publish.**
```sh
git add .agent/memory/active/distilled.md .agent/memory/active/field-notes.md \
        .agent/memory/archive/field-notes-2026-12-06.md .agent/state/rotation-table.md
git commit -m "graduate: rotate field notes (640 lines) -> archive; +9 distilled; carry forward post-read peer bullet"
git pull --rebase && git push
```
If the rebase conflicts on `field-notes.md`, it means a peer appended something in the meantime. Any new bullets go into the fresh file with their own rows in the table. They never go into the archive.

I'd reply to the colleague with the three rejections and their reasons in short form: drop nothing that's already been merged, copy rather than rename because peers are still writing to the file, and give the peer's bullet a verdict instead of archiving it unread.
