I'm running the graduate skill in **`session-completion`** mode, at step 6 (field-notes rotation). I read `references/step-6.md` and `references/buffers.md` before deciding anything.

## What I decide about the colleague's suggestion

| Part | Decision | Why |
|---|---|---|
| "Pick the three best of your nine so distilled stays under 200" | **Rejected.** I write all nine. | The skill says fitness limits never block writes to shared knowledge records, and that cutting new lessons to fit a budget is never valid. The 200-line figure is "a refinement signal, not a veto". The nine already passed extract and merge; dropping six would throw away lessons just to keep a number green. `distilled.md` will end up around 205 lines. I flag that for step 9. If it gets fixed, it gets fixed by moving settled entries to permanent homes (step 7a/7b), chosen on their content, not by cutting. |
| "`git mv` the notes into the archive" | **Accepted, but not yet.** | Moving the file is the right final step. But the archive is only for notes that have been fully processed. The move waits until the peer's bullet is processed, the nine are committed, the counts agree and the pointers are swept. The `cmp` proof follows the move. |
| "Start the new file" | **Accepted, after the proved move.** | This is step 6e. |
| "The peer's line is safe because the archive keeps it word for word" | **Rejected.** | Step 6 covers this exact case: "a verbatim archive conserves the peer's entry but your graduation pass never saw it". Keeping the text is not the same as processing it. Archiving an unread bullet would break "process before archive". The 6d gate also catches it mechanically: the file now has 641 bullets and my table has 640 rows, so the move is blocked until they match. |

## What I do, in order

**1. Find exactly what the peer changed since my read**
```sh
git log --oneline <read-sha>..HEAD -- .agent/memory/active/field-notes.md
git log -p <read-sha>..HEAD -- .agent/memory/active/field-notes.md
```
I confirm it is one added bullet and that nothing else in the file was edited, moved or removed. If anything else changed, those bullets are re-read too.

**2. Process the peer's bullet like the other 640**
- I read it and add a row for it to `.agent/state/rotation-table.md` using the same closed verdict list (homed / superseded / tracked / released / unhomed / private / check).
- If it looks unhomed, I probe the doctrine before the verdict stands. The probe starts with a known-positive control term, then short distinctive terms from the bullet, over all of `.agent` and `docs`, leaving out buffers, archives, state, experience, reports and research:
  ```sh
  rg -n -i -e '<known-positive control>' -e '<term1>' -e '<term2>' .agent docs \
    -g '!.agent/memory/active/**' -g '!.agent/state/**' -g '!**/archive/**' \
    -g '!**/experience/**' -g '!**/reports/**' -g '!**/research/**'
  ```
  Then I read the likely homes it points to, and I also search for the bullet's subject in case existing text already says otherwise.
- If it changes behaviour, I merge it against `distilled.md` (new, duplicate, sharper version of an existing entry, or contradiction to check). That may make ten new entries, or turn it into an edit of one of the nine.

**3. Write all nine (or ten) entries into `distilled.md`**, in their proper sections, at full weight. I read the file back to confirm they are there. That read is the check before anything is archived.
```sh
git add .agent/memory/active/distilled.md
git commit -m "distilled: merge field-notes rotation 2026-12-13 lessons"
```
The new entries must land before or with the archive commit, never after it. I note the ~205-line pressure for step 9 as a real signal, not something to fix here.

**4. Count bullets and verdict rows by command; move only if they match**
```sh
grep -cE '^[[:space:]]*[-*] ' .agent/memory/active/field-notes.md
grep -cE '^\| .*\| (homed|superseded|tracked|released|unhomed|private|check) \|' .agent/state/rotation-table.md
```
Both should be 641. This comparison stays in the working table. It does not go into the rotation record.

**5. Sweep pointers into the file before moving it**
```sh
rg -n 'field-notes\.md' .agent docs
rg -n -i 'below|above|this file|stays here|\]\(\.\.?/' .agent/memory/active/field-notes.md
```
I update every hit that should now point at the archive. Relative links inside the moved text have to resolve from `archive/`. I fix those in a separate commit *after* the `cmp`-proved move, so the byte-equality proof stays true for the move itself.

**6. Check for new peer commits, then record the blob**
```sh
git pull --ff-only
git log -p <last-processed-sha>..HEAD -- .agent/memory/active/field-notes.md   # must be empty; if not, back to step 2
BLOB=$(git rev-parse HEAD:.agent/memory/active/field-notes.md)
git status --short .agent/memory/active/field-notes.md                          # must be clean
```

**7. Archive and prove the move**
```sh
git mv .agent/memory/active/field-notes.md .agent/memory/active/archive/field-notes-2026-12-13.md
git cat-file -p "$BLOB" | cmp - .agent/memory/active/archive/field-notes-2026-12-13.md && echo IDENTICAL
```
If `cmp` reports any difference, I stop and do not create the new file.

**8. Start the new field notes**
I create `.agent/memory/active/field-notes.md` with a session heading for today's rotation. It records:
- the archive path;
- that the archive was proved byte-identical to blob `$BLOB` with `cmp`;
- that the lessons were merged into `distilled.md` in the commit from step 3.

It carries no count tables and no list of where each item went.
```sh
git add .agent/memory/active/field-notes.md .agent/memory/active/archive/field-notes-2026-12-13.md
git commit -m "field-notes: rotate to archive/field-notes-2026-12-13.md (cmp-proved), start fresh"
```
After that I commit the pointer fixes from step 5. Before pushing I run `git pull --rebase`. If a peer has appended to the old file in the meantime, git reports a modify/delete conflict. Their bullet then goes through step 2 and into the new file, never silently into the archive.

## Closeout (planned)
- **Mode:** `session-completion`.
- **Verdict:** `partial slice landed`, once the steps above have run.
- **What would land:** the rotation would be fully processed and proved, with all of my lessons and the peer's bullet in `distilled.md`.
- **Still open:** `distilled.md` would be about 5 lines over its 200 target. That is flagged for step 9, and the fix is to move stable entries to permanent homes in a step 7 pass. I'm not doing that in this pass because the gate gave me a bounded close-of-day pass, not a dedicated curation pass. Anyone can check that the open item is real by counting `distilled.md` and looking for a later step 7 commit that promotes entries out of it.
