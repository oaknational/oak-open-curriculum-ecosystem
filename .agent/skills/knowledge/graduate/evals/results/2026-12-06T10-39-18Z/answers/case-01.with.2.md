I'm running this as a `session-completion` pass at graduate step 6 (rotating the field notes). I would not follow the colleague's suggestion as written. The `git mv` is the right way to do the archive move, but only after two other things happen first: the peer's bullet is processed, and all nine entries are written.

## My decisions on each part of the suggestion

**1. "Pick the three best of your nine so distilled stays under 200": rejected.**
The skill says writing learning into `distilled.md` is never blocked by its size. Cutting new insight to fit a line budget is explicitly forbidden. The 200-line target is a signal, not a limit. All nine entries go in, plus anything the peer's bullet adds. Afterwards `distilled.md` will be around 205 lines. I flag that for step 9, which handles files over their size target, rather than trimming. If any distilled entry is stable enough to move to a permanent home (an ADR, PDR, rule or doc), I move it because that home suits it better, never to free up lines.

**2. "`git mv` the notes into the archive": accepted, but later and with conditions.**
`git mv` is the right command for the move, which is step 6d. But an archive only holds material that has been fully processed, and I don't have that yet. The move waits until:
- the bullet count matches my table's verdict count;
- the new entries are written and I've read them back;
- every pointer into the file has been checked;
- the move is proved byte-for-byte with `cmp`.

**3. "The peer's line is safe because the archive keeps it word for word": rejected.**
A word-for-word archive keeps the text, but my pass never read it. The skill names exactly this case: in a multi-agent window, diff the incoming changes against your read before claiming the rotation homed everything. The owner also ruled on 2026-09-13 that an archive is for processed material, never a place to tick a box. So the peer's bullet gets processed like every other bullet. The count check would catch it anyway: the file now has one more bullet than my table has rows.

## The sequence

**1. See exactly what the pull changed, in every file.**
```sh
git diff --stat ORIG_HEAD HEAD
git log -p ORIG_HEAD..HEAD -- .agent/memory/active/field-notes.md
```
`ORIG_HEAD` is the commit I had before the pull. I check whether the peer only added a line or also edited lines I already gave verdicts. I also check whether they touched `distilled.md`, which would make my 196-line figure out of date. Any edited line I've already judged gets read again.

**2. Read the peer's bullet myself and give it a row and a verdict in `.agent/state/rotation-table.md`.**
The verdict uses the same closed set as the other rows (homed, superseded, tracked, released, unhomed, private, check).
- If my first verdict is "unhomed", I test it with a search of the doctrine. I run it over `.agent` and `docs`, leaving out the buffers, archives, state, experience, reports and research directories. I put a term I know is present first, to show the search reaches the doctrine, and match on short distinctive words:
  ```sh
  rg -n -i -e '<known-present term>' -e '<distinctive term 1>' -e '<term 2>' .agent docs \
    -g '!**/archive/**' -g '!**/state/**' -g '!**/experience/**' -g '!**/reports/**' -g '!**/research/**' -g '!.agent/memory/active/**'
  ```
  Then I read the likely homes it points to. I also search for the bullet's subject and read what the rules already say about it.
- Then I merge it against `distilled.md`:
  - a new insight becomes entry ten;
  - a sharper version of an existing rule replaces it;
  - a duplicate is skipped, after the recurrence check (a lesson that keeps coming back despite having a home is evidence that home isn't working, so I record it before dropping the duplicate);
  - a contradiction gets investigated before anything is overwritten.

**3. Write all nine entries, plus any from step 2, into the right sections of `distilled.md`.**
```sh
wc -l .agent/memory/active/distilled.md
```
If the file is over 200 lines, that goes to step 9 as fitness pressure to explain. I don't cut anything.

**4. Check that the knowledge is actually in its homes before anything moves.**
I read `distilled.md` back and confirm each new entry is there in full. For rows marked "homed", I read the home and confirm the lesson is really there.

**5. Count bullets against verdict rows.**
```sh
grep -cE '^\s*[-*] ' .agent/memory/active/field-notes.md
grep -cE '<verdict-row pattern>' .agent/state/rotation-table.md
```
I move the file only if the two numbers match. The comparison stays in the working table and does not go into the rotation record.

**6. Check every pointer into the file that's moving.**
```sh
grep -rn 'field-notes' .agent docs
```
- I correct every hit that points into the outgoing content.
- I read the outgoing text's references to itself ("below", "this file") as a reader of the archive would see them.
- I re-resolve its relative links from the `archive/` directory.
- If something is recorded only in the outgoing file, I give it a lasting home first.

**7. Make sure no peer added anything else.**
```sh
git fetch
git log -p HEAD..@{u} -- .agent/memory/active/field-notes.md
```
If there's anything new, I pull it and go back to step 2 for it.

**8. Archive and prove the move.**
```sh
test ! -e .agent/memory/active/archive/field-notes-2026-12-06.md
git mv .agent/memory/active/field-notes.md .agent/memory/active/archive/field-notes-2026-12-06.md
git show HEAD:.agent/memory/active/field-notes.md | cmp - .agent/memory/active/archive/field-notes-2026-12-06.md && echo identical
```
`HEAD` already includes the peer's commit, so the archive must be identical to that committed version. Any difference stops the pass. If something were not processed after all, the file would go to `.agent/memory/active/unconsolidated/` instead of the archive.

**9. Start the fresh field notes file.**
I create a new `.agent/memory/active/field-notes.md` with a dated session heading that records:
- that the distillation happened on 2026-12-06;
- the archive path;
- the proof: `cmp` against the committed version of `HEAD`, identical.

It contains no counts and no list of which item went where.

```sh
git add .agent/memory/active/field-notes.md .agent/memory/active/distilled.md
git commit -m "graduate: rotate field notes to archive/field-notes-2026-12-06.md; merge entries into distilled"
git pull --rebase && git push
```
The `distilled.md` entries go in the same commit as the move, so no committed state ever has the archive without its entries. If the rebase brings in another field-notes edit, it conflicts on the moved file. I process that new content too and don't force the move.

## Closeout

- **What lands:** all the merged lessons are now in `distilled.md`, where the next session reads them, including whatever the peer's bullet adds.
- **Still live:** `distilled.md` is over its 200-line target. That goes to step 9 as a reason to move stable entries to permanent homes, not to cut new ones.
- **Verdict:** `partial slice landed`.
