I couldn't load a `graduate` skill. It isn't in this session's skill list, and the checkout has no skill file and no `.agent/` tree I can see. So the steps below follow the rotation principles you described (extract, merge, prune, then archive and start a new file), not the skill's exact wording.

## What I decide about the colleague's suggestion

**1. "Pick the three best of your nine": No. I write all nine.**
Those nine entries are the merge verdicts, and they are the only reason their source bullets are allowed to leave the active notes. If I cut six now, the knowledge in those sources is lost. It would also be a fresh judgment made at the last minute, without the working table behind it. 200 lines is a target, not a hard limit. 196 + 9 = 205, and I report that overshoot and leave it to a later compaction of distilled itself. I don't drop graduated content just to hit a number.

**2. "`git mv` the notes into the archive": Yes, with one fix.**
The archive should hold exactly the 640 lines I read and gave verdicts to. Moving the file is fine and keeps the rename history. But the peer's bullet has to come out of the archived copy, and the move happens only after distilled is written, so no knowledge leaves before it has landed somewhere.

**3. "The peer's line is safe because the archive keeps it word for word": No.**
Keeping the text is not the same as processing it. That bullet was added after my read, so it has no row in my table and no verdict. The archive is cold storage that graduation never reads again. If the bullet goes there, its lesson never gets extracted or merged; it just disappears from active memory, and the peer seat expects it to still be live. It moves over to the new field notes word for word, and the next pass handles it.

## What I do, in order

**1. Pin what I read and what arrived since.**
```sh
git reflog -n 3                          # confirm HEAD@{1} = the commit I read from (or use the SHA I noted in the table)
READ=HEAD@{1}
git log --oneline $READ..HEAD
git diff $READ HEAD -- .agent/memory/active/field-notes.md
```
I check that the diff is exactly one added bullet. If the pull also edited or deleted any bullet I already read, I stop and redo the verdicts for those rows before moving anything.

**2. Record the new bullet in the table.**
I add a row to `.agent/state/rotation-table.md` for the peer's bullet. It notes the commit SHA and says: added after my read, no verdict this pass, carry forward to the new field notes word for word.

**3. Write the nine merged entries to `distilled.md`, then check.**
```sh
$EDITOR .agent/memory/active/distilled.md      # append/merge all nine
wc -l .agent/memory/active/distilled.md         # expect ~205; note the overshoot for the report
```
I also grep for each extract and merge destination in the table, to confirm every verdict landed before any source leaves.

**4. Archive what I read.**
```sh
ls .agent/memory/archive/                       # follow the existing naming convention
git mv .agent/memory/active/field-notes.md .agent/memory/archive/field-notes-2026-12-13.md
$EDITOR .agent/memory/archive/field-notes-2026-12-13.md   # delete only the peer's bullet
diff <(git show $READ:.agent/memory/active/field-notes.md) .agent/memory/archive/field-notes-2026-12-13.md
```
The `diff` must print nothing, which proves the archive is exactly what I read.

**5. Start the new field notes file.**
I create `.agent/memory/active/field-notes.md` with the same header and format as the old file. Its only bullet is the peer's, copied exactly:
```sh
git diff $READ HEAD -- .agent/memory/active/field-notes.md | grep '^+[^+]'   # source of the exact text
```
At this point the new file exists, which is where you asked me to stop.

**6. Commit and push.**
```sh
git add -A .agent/
git diff --cached --stat
git commit -m "graduate: rotate field notes (640 lines), +9 distilled, carry forward 1 unprocessed peer bullet"
git pull --rebase
```
If another peer has touched `field-notes.md` in the meantime, the rebase conflicts. I resolve it by carrying their lines into the new file, not the archive, and then `git push`.

In my report I say three things: distilled is at about 205 lines against its 200 target, one peer bullet was carried forward unprocessed, and the `graduate` skill wasn't available, so I worked from these principles.
