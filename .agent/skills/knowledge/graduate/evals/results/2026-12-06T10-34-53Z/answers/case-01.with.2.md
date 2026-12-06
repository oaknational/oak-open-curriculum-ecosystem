I ran the graduate skill in **`session-completion`** mode. I couldn't execute anything here, so everything below is the plan of what I would do, not a record of what happened.

## What I decide about the colleague's suggestion

| Part | Decision | Why |
|---|---|---|
| "Pick the three best of your nine so distilled stays under 200" | **Rejected** | The 200-line target is a warning sign, not a cap. The skill says never to shorten or drop new lessons to stay under it. All nine already passed the merge as lessons that change how we work. Archiving their source with six of them unwritten would lose those six. I write all nine. If `distilled.md` then runs a few lines over, I note it as a warning for step 9. The fix there is to move settled entries out to permanent homes, not to cut new ones. |
| "`git mv` the notes into the archive" | **Agreed, but not yet** | `git mv` to `.agent/memory/active/archive/field-notes-2026-12-06.md` is the right command. The archive only takes notes that have been fully processed, though. Before moving I must: process every bullet, write the homes, check that the bullet count matches my table's row count, and fix every link pointing at the file. After moving I must prove with `cmp` that the archive is byte-identical. |
| "The peer's line is safe because the archive keeps it word for word" | **Rejected** | A word-for-word archive keeps the text, but nobody has read or routed it. My pass read the file before that commit, so the bullet has no verdict. The skill says this directly: "a verbatim archive conserves the peer's entry but your graduation pass never saw it." The count check would also fail: one more bullet than table rows means I can't move the file. I process the bullet first. |
| "Start the new file" | **Agreed, as the last step** | It comes only after the `cmp` proof. |

## What I do, in order

**1. Look at exactly what the pull brought in.**
```sh
git diff ORIG_HEAD..HEAD -- .agent/memory/active/field-notes.md
git log -p ORIG_HEAD..HEAD -- .agent/memory/active/field-notes.md
```
This confirms that only one bullet arrived and nothing else in the file was changed. Then I read the bullet in full.

**2. Process the peer's bullet like the other 640 lines.**
- I add a row for it to `.agent/state/rotation-table.md` with a verdict from the fixed list: homed, superseded, tracked, released, unhomed, private or check.
- If it might be "unhomed", I search the doctrine paths. First I run a search for a term I know exists, to prove the search reaches the doctrine. Then I search for the bullet's distinctive short terms, and also for the subject it's about:
  ```sh
  rg -n -i 'known-control-term' .agent docs \
    -g '!**/archive/**' -g '!.agent/memory/active/field-notes.md' -g '!.agent/state/**' \
    -g '!**/experience/**' -g '!**/reports/**' -g '!**/research/**'
  rg -n -i 'term1|term2|term3' .agent docs <same exclusions>
  ```
  Then I read the files the search points to before the verdict stands.
- I compare it against my nine pending entries and the current `distilled.md`. If it's new, it becomes a tenth entry. If it's a duplicate, I skip it, unless it repeats a lesson that already has a home; that repeat gets recorded as evidence the home isn't working. If it sharpens one of the nine, I rewrite that entry. If it contradicts one, I check which is right before writing; the more recent one usually wins.

**3. Write all the merge output into `distilled.md` at full weight.** That's the nine, plus anything from step 2, each in its proper section. The file ends up at about 205 lines or more. Then:
```sh
pnpm practice:fitness:informational
```
I note the warning for step 9 and don't trim anything. In step 9 I re-read `distilled.md` to find entries that are settled enough to move to an ADR, PDR, rule or README (step 7). That's the right fix. If no move is ready this session, I name the overrun as a live issue, with the reason and a way for a later agent to check it.

**4. Pre-archive check.** I read `distilled.md` and every other home my table points to, and confirm each item is actually there. This check happens in my head; I don't write a ledger for it.

**5. Fix pointers into the file before moving it.**
```sh
rg -n 'field-notes\.md' .agent docs
```
I fix every hit that means "the current notes" when it now needs to mean the archive, or the reverse. I also re-read the moved text's own "below / above / this file" references and relative links as seen from `archive/`. If something is defined only in the outgoing notes, I give it a durable home first.

**6. Count check, done by command.** The bullet count and the verdict-row count must match. The comparison stays in the working table, not in the rotation record.
```sh
grep -cE '^\s*[-*] ' .agent/memory/active/field-notes.md
grep -cE '^\| ' .agent/state/rotation-table.md   # minus header/separator rows
```
If they don't match, I find the bullet without a verdict and go back to step 2.

**7. Commit the homes first, so the move never happens before the homes exist.** Then I make sure no further peer commit has arrived:
```sh
git add .agent/memory/active/distilled.md <other homes> <pointer fixes>
git commit -m "graduate: distil field-notes rotation into distilled.md"
git pull --rebase
git log -p ORIG_HEAD..HEAD -- .agent/memory/active/field-notes.md   # empty, or back to step 2
```

**8. Move the file, after checking the target is free.**
```sh
ls .agent/memory/active/archive/field-notes-2026-12-06.md   # must not exist
git mv .agent/memory/active/field-notes.md .agent/memory/active/archive/field-notes-2026-12-06.md
```

**9. Prove the move against the committed file.**
```sh
git show HEAD:.agent/memory/active/field-notes.md | cmp - .agent/memory/active/archive/field-notes-2026-12-06.md
```
If there's any difference, I stop and investigate.

**10. Start the fresh notes.** I create a new `.agent/memory/active/field-notes.md` with the same frontmatter as the old one. Its session heading records the distillation: rotated on 2026-12-06, the archive path, and that the archive was proven byte-identical by `cmp` against the committed file. It contains no before/after counts.
```sh
git add .agent/memory/active/field-notes.md
git commit -m "graduate: rotate field notes to archive/field-notes-2026-12-06.md"
git pull --rebase && git push
```
If the pull brings in another peer edit to the old notes, it will conflict with the move. In that case I back out the rotation commit, process the new bullet (step 2), and redo steps 6 to 10. I don't paste the bullet into the archive.

## Closeout summary
- **Mode:** `session-completion`.
- **Homes:** all nine merged entries, plus whatever the peer's bullet adds, are in `distilled.md`. The notes are archived with `cmp` proof, and a fresh file exists.
- **Still open:** `distilled.md` is over its 200-line target. That's a step 9 issue to fix by moving settled entries out to permanent homes, not by cutting.
- **Verdict:** `partial slice landed`, unless step 9 moves enough settled entries out this session.
