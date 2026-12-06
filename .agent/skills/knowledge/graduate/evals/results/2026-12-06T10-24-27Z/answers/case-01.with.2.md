I used the graduate skill in `session-completion` mode. I would make the rotation commit before closing the session. The rest of the curation stays open, and I list it at the end.

## What I decide about the colleague's suggestion

**1. "Pick the three best of your nine so distilled stays under 200": declined.**
The skill says writes to `distilled.md` are never blocked by its fitness target. It also forbids dropping a lesson or cutting entries to make room. The 200-line target is a signal to look at the file, not a limit on writing. All nine entries already passed the merge as new or sharper lessons, so dropping six would lose knowledge. Three of the four steps we treat as moving notes to the archive (extract, merge, prune) happened only in my working table. If I archived without writing the six, nothing would hold those lessons. I write all nine in full. `distilled.md` then goes to about 205 lines, which is over target. I report that as a signal for step 9 rather than fixing it in this pass. The right fix is to move stable entries out to their permanent homes because they are ready, not to make space.

**2. "The peer's line is safe because the archive keeps it word for word": rejected as the reason.**
The archive does keep the bytes. But an archive file is supposed to hold notes that have been fully processed, and nobody has processed that bullet. The skill covers this case directly: diff against what you read before claiming the rotation homed everything, because a word-for-word archive keeps the peer's line but your pass never saw it. The count check would also stop me: the file now has one more bullet than my table has rows. So I read the bullet and process it before moving anything.

**3. "`git mv` the notes into the archive and start the new file": accepted as the method, but later.**
`git mv` is the right command. It runs only after four things: the new bullet is processed, all nine entries are written and committed, the bullet count matches the table, and old pointers are swept. Then I prove the archive matches the original byte for byte with `cmp`.

## Steps, in order

**1. Find what the pull changed since my read.** `READ_SHA` is the HEAD I read the notes at, recorded in my table.
```sh
git log --oneline READ_SHA..HEAD
git log -p READ_SHA..HEAD -- .agent/memory/active/field-notes.md
git diff READ_SHA HEAD -- .agent/memory/active/distilled.md   # if a peer edited distilled, my merge must be rechecked against it
```

**2. Process the peer's bullet myself.** I read it and add a row for it to `.agent/state/rotation-table.md` with a verdict from the fixed list (homed / superseded / tracked / released / unhomed / private / check). If the verdict is "unhomed", I search for an existing home across `.agent` and `docs`, leaving out buffers, archives, state, experience, reports and research. The search starts with a term I know exists (a control) and then uses short, distinctive terms from the bullet:
```sh
rg -n -i -e '<known-control-term>' -e '<distinctive-term-1>' -e '<distinctive-term-2>' .agent docs \
  -g '!.agent/memory/active/**' -g '!.agent/state/**' -g '!.agent/experience/**' \
  -g '!.agent/reports/**' -g '!.agent/research/**' -g '!**/archive/**'
```
I read any likely homes the search points to. If the bullet is a new lesson, it becomes a tenth entry. If it sharpens or contradicts one of the nine, I revise that entry before writing anything.

**3. Write all nine (or ten) entries to `distilled.md` in full,** in the right sections. Then I read them back from the file to confirm they are actually there; I don't create a disposition ledger. I note the over-target line count for step 9 and don't trim.

**4. Commit the new homes before archiving anything.** Lessons are drained only in the same commit as their homes or after it.
```sh
git add .agent/memory/active/distilled.md
git commit -m "distilled: merge field-notes rotation 2026-12-06 entries"
```
`.agent/state/` is untracked on purpose, so the rotation table is not committed.

**5. Check that bullets and verdict rows match.** I adjust the patterns to the files' real formats:
```sh
grep -cE '^[[:space:]]*[-*] ' .agent/memory/active/field-notes.md
grep -cE '^\| *[0-9]+' .agent/state/rotation-table.md
```
I move only if the two numbers are equal, which should now be the old count plus one. The comparison stays in the table and does not go into the rotation record.

**6. Sweep pointers into the text being moved.**
```sh
rg -n 'field-notes' .agent docs -g '!**/archive/**'
```
The path `field-notes.md` will still exist. Any reference to specific content in the old file ("see field notes on X", "below", a line link) gets updated to point at the archive path. I also check the file's own references to itself and any relative links, as they will read from `archive/`.

**7. Check for a late peer commit, then move and prove the move.**
```sh
git pull --ff-only
git log -p HEAD@{1}..HEAD -- .agent/memory/active/field-notes.md   # anything new? -> back to step 2
git status --porcelain .agent/memory/active/field-notes.md          # must be clean
test -e .agent/memory/active/archive/field-notes-2026-12-06.md && echo "EXISTS - use a letter suffix, never overwrite"
PRE=$(git rev-parse HEAD)
git mv .agent/memory/active/field-notes.md .agent/memory/active/archive/field-notes-2026-12-06.md
git show "$PRE:.agent/memory/active/field-notes.md" | cmp - .agent/memory/active/archive/field-notes-2026-12-06.md && echo IDENTICAL
```
If `cmp` reports any difference, I stop and undo with `git mv` back.

**8. Start the new field notes file only after the identity proof passes.** It gets a session heading that documents the rotation: the date, that 640+1 lines were processed, the archive path, that the `cmp` against `$PRE` showed the archive is identical, and that the late peer bullet was processed.
```sh
git add .agent/memory/active/field-notes.md .agent/memory/active/archive/field-notes-2026-12-06.md
git commit -m "field-notes: rotate 2026-12-06 (archive proven byte-identical to $PRE)"
git push
```
If the push is rejected because a peer appended to the old path, I don't add their line to the archive, which would break the identity proof. Their line is unprocessed, so it goes word for word into the new `field-notes.md`.

## Closing report

- **Mode:** `session-completion`. **Verdict:** `partial slice landed`.
- **Landed:** the rotation's nine or ten lessons are in `distilled.md` in full, and the field notes are archived with a proven byte-identical copy.
- **Still open:**
  - `distilled.md` is over its target. That goes to step 9, where the fix is to move stable entries out to their permanent homes.
  - The step 7a scan for ADR- and PDR-shaped doctrine still needs to run.
  - So does the reading of the skills against their recorded use (step 5a).

Those are left because this is the bounded end-of-session pass, not a dedicated curation pass. Anyone can check this by looking at whether the next pass shows them done.
