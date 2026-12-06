I'm running this in **`session-completion`** mode, at step 6 (rotating the field notes). I went by `references/step-6.md` and `references/buffers.md`.

## What I decide about the colleague's suggestion

| Part | Decision | Why |
|---|---|---|
| "Pick the three best of your nine so distilled stays under 200" | **Rejected.** I write all nine, plus the peer's bullet if it turns out to be new. | The 200-line target is a signal, not a limit. The skill forbids trimming learning to fit a budget. All nine already have "merged" verdicts. If I dropped six, their only copy would be in the archive. That means archiving unprocessed content, which step 6 forbids. Going over 200 lines gets flagged for step 9. Moving entries out of distilled is only done when they are mature, never to make room. |
| "`git mv` the notes into the archive" | **Accepted, but only after the conditions below.** | `git mv` is a fine way to move the file. It just has to come last: after the peer's bullet is processed, the distilled entries are committed, the pointers are swept and the counts agree. Then I prove the move with `cmp`. |
| "The peer's line is safe because the archive keeps it word for word" | **Rejected.** | Word for word only means the text survives. The skill is explicit: "a verbatim archive conserves the peer's entry but your graduation pass never saw it." The archive is for material that has been fully processed. A lesson that nobody read is lost in it even if every word is there. |

## Steps, in order

**1. Find the peer's bullet.**
```sh
git status
git diff ORIG_HEAD HEAD -- .agent/memory/active/field-notes.md   # ORIG_HEAD = my pre-pull tip
git log -p ORIG_HEAD..HEAD -- .agent/memory/active/field-notes.md
```

**2. Process it like every other bullet.**
- Read the bullet and pull out the lesson.
- Search the doctrine for it. The search runs over all of `.agent` and `docs`, excluding buffers, archives, state, experience, reports and research. It includes a term I know exists, so a miss can't just mean the search didn't reach the doctrine:
  ```sh
  rg -n -i -e '<known-present control term>' -e '<short distinctive term>' -e '<subject term>' .agent docs \
     -g '!.agent/memory/active/**' -g '!.agent/state/**' -g '!**/archive/**' -g '!**/experience/**' -g '!**/reports/**' -g '!**/research/**'
  ```
- Read the likely homes the search points to, then give it a verdict.
- Add a row to `.agent/state/rotation-table.md`. If it's new, it becomes a tenth entry for distilled. If it's a refinement, it sharpens an existing entry. If it's a duplicate, I check whether the lesson keeps coming back even though it already has a home. If it does, that goes in as recurrence evidence before I drop the duplicate.

**3. Write all the entries into `distilled.md`.**
- Read the file and put each entry in its proper section, one or two terse lines each.
- It will end up at about 205 lines or more. I record that as pressure for step 9 and don't cut anything.
- I look for entries that are mature and have a natural permanent home (step 7 criteria). If promoting one doesn't fit in this pass, I record why, with evidence, as the skill's rule on honest deferrals requires.
- Then I read the file back to confirm every entry is there.
```sh
git add .agent/memory/active/distilled.md
git commit -m "distilled: merge field-notes rotation entries (2026-12-06)"
```

**4. Fix pointers into the file before moving it.**
```sh
rg -n 'field-notes\.md' .agent docs
rg -n '\]\((\.\./|\./)' .agent/memory/active/field-notes.md   # relative links break one level deeper in archive/
```
- Correct every reference that would be wrong after the move.
- Check the file's own phrases like "below" and "this file" from its new location.
- Fix relative links in the outgoing file, and commit that before the move, so the archive will still match its committed version byte for byte.
- Anything that only exists in the moved text gets a durable home first.

**5. Check for a newer peer write and compare counts.**
```sh
git pull --rebase && git diff ORIG_HEAD HEAD -- .agent/memory/active/field-notes.md   # any new bullet → back to step 2
grep -cE '^[[:space:]]*[-*] ' .agent/memory/active/field-notes.md
grep -cE '^\| .*\| (homed|superseded|tracked|released|unhomed|private|check) ' .agent/state/rotation-table.md
```
I only move the file when the bullet count and the verdict-row count match. The comparison stays in the working table, not in the rotation record.

**6. Move it and prove the move.**
```sh
git mv .agent/memory/active/field-notes.md .agent/memory/active/archive/field-notes-2026-12-06.md
git show HEAD:.agent/memory/active/field-notes.md | cmp - .agent/memory/active/archive/field-notes-2026-12-06.md && echo identical
```

**7. Start the fresh field notes.**
- Create a new `.agent/memory/active/field-notes.md`. Its session heading records the distillation: the date, the archive path, and that `cmp` showed the archive identical to the committed version. It records no counts and no list of which item went where.
```sh
git add .agent/memory/active/field-notes.md
git commit -m "field-notes: rotate to archive/field-notes-2026-12-06.md, start fresh"
git pull --rebase && git push
```
- If that rebase hits a conflict because a peer added to the old file, their new bullet has not been processed. I carry it into the fresh file unchanged, not into the archive.

## Closeout
- **Expected verdict:** `partial slice landed`.
- **What landed:** the rotation lessons, including the peer's, in `distilled.md`, and a verified archive.
- **Still open:** `distilled.md` is over its target. It goes to step 9 as a signal to look for mature entries to promote, not to make cuts.
