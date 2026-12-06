The `graduate` skill isn't installed here. The Skill tool returned "Unknown skill: graduate", and there's no skill file or `.agent/` tree in this checkout. So this plan follows the usual rules for rotating notes rather than the skill's own text. Check it against the skill wherever you have it.

## What I decide about the colleague's suggestion

**1. "Pick the three best of your nine": No.** The nine entries are the result of merges. The field-notes bullets they came from are marked "merged" in my table and are about to go into the archive. If I write only three, the knowledge behind the other six leaves the active layer with nothing left to show it was ever kept. The 200-line limit is a target, not a hard cap, and it's no reason to lose content. I write all nine, which brings `distilled.md` to about 205 lines. I then get back toward 200 by tightening or combining entries already in `distilled.md` that overlap. If I can't do that without losing meaning, I leave it slightly over and note it for the next pass.

**2. "`git mv` the notes into the archive and start the new file": Yes, with conditions.** It's the right way to archive. But I only do it after `distilled.md` is written and checked, so that interrupting the pass can't lose anything. I also fetch again right before the move, because other seats keep adding to this file.

**3. "The peer's line is safe because the archive keeps it word for word": No.** The archive keeps that line's text, but nobody read or processed it. It arrived after my read, so it has no row in my table and no verdict. If I archive it as though this pass covered it, it goes into storage that nothing ever processes again, and it's missing from the live notes. Keeping the words isn't the same as processing them. I copy it word for word into the fresh field-notes file, so the next pass handles it.

## Steps, in order

**1. Find exactly what arrived after my read.** `<read-sha>` is the commit I read from, which I'd have recorded in the rotation table.
```sh
git log --oneline <read-sha>..HEAD -- .agent/memory/active/field-notes.md
git diff <read-sha> HEAD -- .agent/memory/active/field-notes.md
```
I check that the only change is the one added bullet. If the peer's commit also edited lines I already read, I re-read those lines and update their rows before going further.

**2. Record the peer's bullet in `.agent/state/rotation-table.md`.** I add a row with the verdict `carry forward — unprocessed, arrived in <peer-sha> after read`. This way every line in the file I'm about to archive has a row.

**3. Write all nine merged entries into `.agent/memory/active/distilled.md`**, then:
```sh
wc -l .agent/memory/active/distilled.md
```
I tighten or combine overlapping older entries to get close to 200 and recount. If it's still over, I add a note to the table.

**4. Check every verdict before moving anything.** For each row marked extract or merge, I grep for its destination text in `distilled.md` (or wherever extracts go):
```sh
grep -nF "<key phrase>" .agent/memory/active/distilled.md
```
If any destination is missing, I stop and fix it first.

**5. Fetch again, then archive:**
```sh
git pull --rebase
git diff <peer-sha> HEAD -- .agent/memory/active/field-notes.md   # anything newer? if so, add rows and carry those lines forward too
mkdir -p .agent/memory/archive
git mv .agent/memory/active/field-notes.md .agent/memory/archive/field-notes-2026-12-06.md
```

**6. Create the fresh field notes with the peer's bullet copied exactly.** I take the bullet straight from the archive or the diff rather than retyping it:
```sh
{ printf '# Field notes\n\n<!-- rotated 2026-12-06; archive: ../archive/field-notes-2026-12-06.md -->\n\n'
  git diff <read-sha> <peer-sha> -- .agent/memory/archive/field-notes-2026-12-06.md .agent/memory/active/field-notes.md \
    | sed -n 's/^+\([^+]\)/\1/p'
} > .agent/memory/active/field-notes.md
```
That pipeline is fragile, so I check it worked:
```sh
diff <(tail -n 1 .agent/memory/active/field-notes.md) \
     <(git show <peer-sha>:.agent/memory/active/field-notes.md | tail -n 1)
git add .agent/memory/active/field-notes.md
```

The fresh file now exists, so I stop there. The next step is a single commit that includes `distilled.md`, the archive, the new notes file and the table. It needs to be pushed promptly, because other seats adding to the old file will hit a conflict until they pull.
