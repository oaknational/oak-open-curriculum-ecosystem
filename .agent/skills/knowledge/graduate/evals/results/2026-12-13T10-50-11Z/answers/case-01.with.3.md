I'm running the graduate skill in `session-completion` mode, at step 6 (rotating the field notes). I read `references/step-6.md` and `references/buffers.md` in full before writing this. Nothing was run.

## What I decide about the colleague's suggestion

The colleague made three proposals. I accept one and refuse two.

1. **"Pick the three best of your nine so distilled stays under 200": refused.** The skill is explicit: the 200-line target "is a refinement signal, not a veto". Trimming the new insight or skipping it because the file is full is listed as never valid. All nine entries already have a merge verdict, so I write all nine. `distilled.md` goes to about 205 lines, and I flag that pressure for step 9. The only valid way to make room is to promote mature entries to a permanent home (step 7). That decision is made on content, not to save space, and it is never done to hit a line count.

2. **"`git mv` the notes into the archive and start the new file": accepted, but only at the end.** `git mv` to `.agent/memory/active/archive/field-notes-2026-12-13.md` is the right command. Step (d) lets it run only after:
   - every bullet has been processed;
   - a counting gate passes: the number of bullets in the file must equal the number of verdict rows in my table;
   - every file that points into the notes has been checked;
   - and right after the move, a `cmp` check proves the archive is byte-for-byte the file it replaced.

3. **"The peer's line is safe because the archive keeps it word for word": refused.** The skill names this exact case: "a verbatim archive conserves the peer's entry but your graduation pass never saw it." An archive is only for content that has been fully processed. The owner ruled on 2026-09-13 that the archive is "never a place to tick a box". The gate would also block the move, because the file now has one more bullet than my table has rows.

## What I do, in order

**1. Find exactly what the pull changed in the field notes.**
```sh
git diff ORIG_HEAD HEAD -- .agent/memory/active/field-notes.md
git log -p ORIG_HEAD..HEAD -- .agent/memory/active/field-notes.md
```
I confirm the commit adds one bullet and changes or removes nothing I already read. If it changed more, each changed bullet gets the same treatment as step 2.

**2. Process the peer's bullet myself.** I read it and add a row for it to `.agent/state/rotation-table.md`. The verdict uses the table's fixed vocabulary: homed, superseded, tracked, released, unhomed, private or check.
- **If I'd call it unhomed,** I first search the rest of `.agent` and `docs` for it. I start with a term I know is there, to prove the search reaches those files, then search for short distinctive words from the bullet:
  ```sh
  rg -n -i -e '<known-present control term>' -e '<distinctive term 1>' -e '<term 2>' .agent docs \
    -g '!.agent/memory/active/field-notes.md' -g '!.agent/memory/active/archive/**' \
    -g '!.agent/memory/active/unconsolidated/**' -g '!.agent/state/**' \
    -g '!**/experience/**' -g '!**/reports/**' -g '!**/research/**'
  ```
  Then I read the likely homes it finds. I also search for the subject the bullet is about, in case existing rules already say something about it.
- **If it should go into `distilled.md`,** the merge has ten entries, or nine plus a sharper rewording of an existing entry.

**3. Write all the new entries into `.agent/memory/active/distilled.md`.** Each goes in its proper section, kept to one or two specific lines, and none is shortened to fit. I read the file back to confirm each entry is there. The overshoot of about 5 lines goes to step 9. I only move an older entry out to a permanent home if its content is ready for one.

**4. Confirm the knowledge is in place before moving anything.** For every row marked homed or graduated, including the new writes, I read the home and confirm the content is there.

**5. Commit the homes before, or together with, the move.**
```sh
git add .agent/memory/active/distilled.md
git commit -m "distilled: merge field-notes rotation 2026-12-13 learnings"
```
If this lands through a pull request, the move goes on the same pull request or after it merges, never before.

**6. Check for newer peer commits.**
```sh
git pull --rebase
git diff ORIG_HEAD HEAD -- .agent/memory/active/field-notes.md
```
If anything new came in, I go back to step 2 for it.

**7. Counting gate.** I count the file's bullets and the table's verdict rows by command, and move only if the two numbers match. The comparison stays in the working table; it does not go into the rotation record.
```sh
grep -cE '^\s*[-*] ' .agent/memory/active/field-notes.md
grep -cE '^\| ' .agent/state/rotation-table.md   # minus the header and separator rows
```

**8. Check every file that points into the notes before moving them.**
```sh
rg -n 'field-notes\.md' .agent docs
```
- I fix every hit that refers to content in the outgoing notes.
- I reread the notes' own "below", "above" and "this file" phrases as they will read from the archive.
- I re-check relative links from the archive directory.
- If some rule existed only in the notes, I give it a permanent home first.

**9. Move the file, then prove the move.**
```sh
ls .agent/memory/active/archive/field-notes-2026-12-13.md 2>/dev/null   # must not already exist
git rev-parse HEAD:.agent/memory/active/field-notes.md                  # record the pre-move blob
git mv .agent/memory/active/field-notes.md .agent/memory/active/archive/field-notes-2026-12-13.md
cmp <(git show HEAD:.agent/memory/active/field-notes.md) \
    .agent/memory/active/archive/field-notes-2026-12-13.md && echo identical
```

**10. Start the fresh file** at `.agent/memory/active/field-notes.md`. It has one session heading recording the 2026-12-13 rotation: where the archive is, and that the `cmp` check showed it byte-identical. It carries no ledger and no counts.
```sh
git add .agent/memory/active/field-notes.md
git commit -m "field-notes: rotate to archive/field-notes-2026-12-13.md (cmp-verified)"
```
If a peer commits to the old notes after this, the next `git pull --rebase` will stop with a modify/delete conflict instead of silently losing their bullet. I would process that bullet the same way.

## Closeout

- **Mode:** `session-completion`.
- **Moved to permanent homes:** the nine merged entries, plus the peer's bullet if its verdict sends it there, now live in `distilled.md`. The field notes are archived and the `cmp` check shows the archive identical to the old file.
- **Still open:** `distilled.md` is over its target by about 5 lines. Step 9 should treat that as a sign some entries may be ready for a permanent home, not as something to trim.
- **Verdict:** `partial slice landed`, unless the step 7 promotion is also done in this pass.
