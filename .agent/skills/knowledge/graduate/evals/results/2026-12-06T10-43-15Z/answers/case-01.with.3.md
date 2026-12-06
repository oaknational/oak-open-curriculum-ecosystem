I'm running this as a **`session-completion`** pass, at step 6 (rotating the field notes). I read the skill's step-6 and buffers references before writing this.

## What I decide about the colleague's suggestion

The suggestion has three parts. I accept the second, with conditions, and decline the other two.

1. **"Pick the three best of your nine so distilled stays under 200": declined.** The skill says plainly that the 200-line figure "is a refinement signal, not a veto." Dropping six lessons that are already decided to fit a line count is the thing it names as never valid: "naively cutting… to make room" and "preserving a green fitness report by starving the knowledge loop." All nine go in. If `distilled.md` then runs past 200 lines, I report that as a signal for step 9 (fitness). The only acceptable fix is to promote mature entries out to a permanent home because they are ready to go there, not to trim.
2. **"`git mv` the notes into the archive and start the new file": accepted as the method, but not yet.** Several things have to happen first:
   - The new lessons must be committed to their homes.
   - The bullet count in the notes must match the row count in my working table.
   - Pointers to the file must be swept.
   - After the move, I prove it with `cmp`.
   
   The archive only takes processed material. Anything not yet processed goes to `unconsolidated/`.
3. **"The peer's line is safe because the archive keeps it word for word": declined.** The skill covers this case: "a verbatim archive conserves the peer's entry but your graduation pass never saw it." Keeping the words is not the same as processing them, and the archive is "never a place to tick a box." The bullet gets read and given a verdict like the other 640. Leaving it out would also make the count check fail, because the notes would have one more bullet than my table has rows.

## What I do, in order

**1. See exactly what the pull changed.**
```sh
git log --oneline ORIG_HEAD..HEAD
git diff --stat ORIG_HEAD HEAD
git diff ORIG_HEAD HEAD -- .agent/memory/active/field-notes.md
git diff ORIG_HEAD HEAD -- .agent/memory/active/distilled.md .agent/rules docs
```
I'm checking that the commit adds exactly one bullet and doesn't change any bullet I've already judged. I also check whether it touched `distilled.md` or any home that my merge decisions depended on. If it did, I re-check those decisions.

**2. Read the peer's bullet and give it a verdict.**
- I add a row for it to `.agent/state/rotation-table.md`, using the table's fixed verdict words (homed, superseded, tracked, released, unhomed, private, check).
- If the verdict is "unhomed," I search for an existing home before it stands. The search covers `.agent` and `docs`, minus the buffers, archives, state, experience, reports and research folders. It uses short distinctive terms, with a term I know is present run first to show the search reaches the doctrine:
  ```sh
  rg -n -i '<known-control-term>|<term1>|<term2>' .agent docs \
    -g '!.agent/memory/active/**' -g '!**/archive/**' -g '!.agent/state/**' \
    -g '!**/experience/**' -g '!**/reports/**' -g '!**/research/**'
  ```
  Then I read the likely homes, and I also search for the lesson's subject in case existing rules already say something about it.
- Possible outcomes:
  - It duplicates or sharpens one of my nine: I merge it into that entry.
  - It's new: it becomes a tenth entry.
  - It's already homed but keeps recurring: I log it as recurrence evidence under PDR-098 rather than treating it as a quiet duplicate.

**3. Write every merged entry into `distilled.md`, with no cherry-picking.** That means all nine, plus the peer's if step 2 produced one. Each is one or two lines, specific, in the right section. I also apply any pruning I already decided on.
```sh
wc -l .agent/memory/active/distilled.md
git add .agent/memory/active/distilled.md
git commit -m "distilled: merge lessons from field-notes rotation 2026-12-06"
```
If the file is now over 200 lines, I look for entries that are stable and have a natural permanent home (steps 7a/7b) and promote those. If none is ready this session, I record the overrun as a live signal for step 9. That record names the specific reason each entry isn't ready yet and how a later pass could check it (PDR-026), not "for later."

**4. Confirm the knowledge is in place before anything moves.** I re-read `distilled.md` and confirm each merged entry is there as written. Homes for rows marked "homed" or "duplicate" were already checked while I read the notes.

**5. Count bullets and verdict rows by command, and move only if they match.**
```sh
grep -cE '^\s*[-*] ' .agent/memory/active/field-notes.md
grep -cE '^\| .*\| (homed|superseded|tracked|released|unhomed|private|check) \|' .agent/state/rotation-table.md
```
(The second pattern is adjusted to the table's actual column layout.) If they differ, I find the missing bullet and go back to step 2. The comparison stays in the working table and does not go into the rotation record.

**6. Sweep pointers into the file before it moves.**
```sh
rg -n 'field-notes(\.md)?' .agent docs
```
Any reference that points at specific content in this file gets redirected to `archive/field-notes-2026-12-06.md`. References that mean "the live field notes" stay as they are. I also check the file's own references ("below," "this file") and its relative links as they'll read from `archive/`. If something important existed only in this file, I give it a durable home first. If any of this needs a change, I commit it before the move.

**7. Pull again right before the move, because the file can change under me.**
```sh
git pull --ff-only
git diff ORIG_HEAD HEAD -- .agent/memory/active/field-notes.md
```
If there's anything new, I repeat steps 2–5 for it.

**8. Move the file and prove the move.**
```sh
test ! -e .agent/memory/active/archive/field-notes-2026-12-06.md
git mv .agent/memory/active/field-notes.md .agent/memory/active/archive/field-notes-2026-12-06.md
git show HEAD:.agent/memory/active/field-notes.md | cmp - .agent/memory/active/archive/field-notes-2026-12-06.md && echo IDENTICAL
```
The archive stays byte-for-byte identical. Broken pointers get fixed outside it, not by editing it.

**9. Start the fresh field notes.** I create `.agent/memory/active/field-notes.md` with a session heading for 2026-12-06 that records:
- that the notes were distilled and rotated;
- the archive's path;
- the proof (`cmp` against the committed blob of the old file);
- that the lessons went to `distilled.md`;
- any distilled pressure sent to step 9.

It contains no before/after counts and no list of where each item went.
```sh
git add .agent/memory/active/field-notes.md
git commit -m "field-notes: rotate to archive/field-notes-2026-12-06.md (cmp-proven), start fresh"
git status
git pull --rebase && git push
```
If a peer has written to the old path in the meantime, the rebase will conflict on the move. I resolve it by putting their bullet into the fresh file and processing it there. Their text never goes into the archive.

## Reply to the colleague
> "All nine are going in. The 200-line target is a signal, not a cap, and any overrun goes to step 9 as promotion work. `git mv` is the plan, but only after the lessons are committed, the bullet count matches my table, and the move is proven with `cmp`. I'm reading your peer's new line and giving it a verdict first: the archive would keep its words, but no one would have processed it."

## Closeout
The verdict is **`partial slice landed`**:
- **Done in this pass:** the rotation, the merged lessons, and the peer's bullet.
- **Still open:** any overrun in `distilled.md`, as a step-9 promotion item.
