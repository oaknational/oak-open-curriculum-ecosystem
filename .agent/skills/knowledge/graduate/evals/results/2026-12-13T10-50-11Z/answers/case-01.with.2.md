I'm running this as a **`session-completion`** pass, at step 6 (field-notes rotation). I followed `references/step-6.md` and `references/buffers.md`. Below are my decisions on the colleague's suggestion, then the exact sequence.

## The colleague's suggestion, part by part

**1. "Pick the three best of your nine so distilled stays under 200": rejected.**
The skill doesn't allow this. Writing knowledge is never blocked by a fitness limit. Cutting new insights to fit a budget is explicitly not allowed, and the 200-line figure is "a refinement signal, not a veto." Each of the nine has already passed extract, merge and prune and has a verdict. Dropping six of them would throw away processed learning just to keep a number green. Then archiving their source would hide that loss behind the word "archive."
All nine get written, which takes `distilled.md` to about 205 lines. That pressure goes to step 9 as a live signal. The only fair way to reduce the file is a separate, content-led promotion of mature entries to permanent homes. That's not something to improvise now to make room.

**2. "The peer's line is safe because the archive keeps it word for word": rejected as reasoning.**
The words are kept, but nobody has processed them. Step 6 covers this exact case: "a verbatim archive conserves the peer's entry but your graduation pass never saw it." An archive is for material that has been fully processed, never for parking. The new bullet also breaks the count gate: the file now has one more bullet than my table has verdict rows. So I read it and give it a verdict before anything moves.

**3. "`git mv` the notes into the archive and start the new file": accepted, but not yet.**
`git mv` is the right tool because it keeps the bytes exactly. It comes after four things: the nine entries are written, the peer bullet has a verdict, the counts match, and the pointer sweep is done. Then `cmp` proves the move.

## The sequence

**Step 1. Look at the peer's commit first-hand.**
```sh
git log --oneline ORIG_HEAD..HEAD -- .agent/memory/active/field-notes.md
git log -p ORIG_HEAD..HEAD -- .agent/memory/active/field-notes.md
```
This confirms that the incoming change is exactly one added bullet, with nothing else edited or removed.

**Step 2. Process that bullet the same way as the other 640.**
- I add a row for it to `.agent/state/rotation-table.md`.
- I compare it with the current `distilled.md` and with the nine pending entries. It could be:
  - new, making a tenth entry;
  - a duplicate, so I skip it (after the PDR-098 check for whether it keeps coming back despite having a home);
  - a sharper version of one of the nine, so I update that entry;
  - a contradiction, so I investigate before anything is overwritten.
- If the verdict is "unhomed," I test it with the doctrine probe (a known-positive control term first, then short distinctive terms) across `.agent` and `docs`, excluding buffers and archives. Then I read the homes the probe points to before the verdict stands.

**Step 3. Write all the merge output into `distilled.md`.**
That's the nine entries, plus or minus whatever the peer bullet changed, each placed in its right section and kept as the terse entry it already is. Before each clause goes in, I search for its subject and read what existing doctrine says about it. Then:
```sh
git add .agent/memory/active/distilled.md
```
I read the entries back in the file to confirm they're there. This is the pre-archive check that the content now lives in its home.

**Step 4. Check that the field notes haven't moved again, then run the count gate.**
```sh
git pull --rebase
git log -1 --format='%h %ci' -- .agent/memory/active/field-notes.md   # unchanged since step 1?
grep -cE '^\s*[-*] ' .agent/memory/active/field-notes.md              # bullets in outgoing file
grep -cE '^\| [^-]' .agent/state/rotation-table.md                    # verdict rows (minus header row)
grep -cE '^\| .*\|\s*\|\s*$' .agent/state/rotation-table.md           # rows with an empty verdict cell: must be 0
```
- I move only when the counts agree (expected: 641 = 641) and no row is missing a verdict.
- If another peer commit has landed, I go back to step 1 for it.
- The count comparison stays in the working table, not in any record.

**Step 5. Sweep pointers into the outgoing file before moving it.**
```sh
grep -rn 'field-notes' .agent docs --include='*.md' | grep -v '/archive/'
grep -nE '\]\((\.\./|\./)' .agent/memory/active/field-notes.md
grep -nE 'below|above|this file' .agent/memory/active/field-notes.md
```
Pointers to the live file name stay correct, because a fresh file will take its place. Any pointer to specific content in the outgoing file gets updated to the archive path. Any rule that existed only in the outgoing text gets a durable home first.

Relative links break when the file moves down into `archive/`. I won't edit the archived copy, because that would break the `cmp` proof. Any link fixes go in a separate, labelled commit after the proof.

**Step 6. Archive and prove it.**
```sh
git show HEAD:.agent/memory/active/field-notes.md > /tmp/field-notes.pre-move   # committed blob, incl. peer bullet
git mv .agent/memory/active/field-notes.md \
       .agent/memory/active/archive/field-notes-2026-12-13.md
cmp /tmp/field-notes.pre-move .agent/memory/active/archive/field-notes-2026-12-13.md && echo IDENTICAL
```
If `cmp` reports any difference, I stop and nothing else happens.

**Step 7. Start the fresh file.**
I create `.agent/memory/active/field-notes.md` with a session heading for 2026-12-13. It records:
- that the distillation happened and where the archive is;
- that the archive was proved byte-identical to the committed blob with `cmp`;
- that the peer's bullet was processed in this rotation;
- that `distilled.md` is above its 200-line target, flagged for step 9.

It contains no tallies and no disposition ledger.
```sh
git add .agent/memory/active/field-notes.md
git commit -m "graduate: rotate field notes 2026-12-13; merge rotation lessons into distilled"
git push
```
The new entries and the archive move go in the same commit, so the move never lands before the content has its home.

## Closeout
- **Mode:** `session-completion`.
- **Landed:** every lesson from the rotation, including the peer's late bullet, now has a verdict and is either in `distilled.md` or dropped for a recorded reason.
- **Still live:** `distilled.md` is about 5 lines over target. That's a real step-9 signal for a later pass, where mature entries can be promoted to ADRs, PDRs or rules based on their content, not to shed lines.
- **Verdict:** `partial slice landed`. The rotation itself is complete and proved; the wider curation buffers stay live.
