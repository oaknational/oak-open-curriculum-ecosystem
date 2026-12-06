I'm running this as a **`session-completion`** graduate pass, at step 6 (rotating the field notes). I took the rules below from `references/step-6.md` and `references/buffers.md`.

## The colleague's suggestion

| Part | Decision | Why |
|---|---|---|
| "Pick the three best of your nine so distilled stays under 200" | **Rejected.** All nine go in. | The 200-line target is "a refinement signal, not a veto". The skill says to preserve the learning first and send the size problem to step 9. Cutting lessons to fit a number is listed as never valid. The six dropped lessons would also be lost in practice: the archive holds only the raw notes, not the distilled lessons, so nobody reading distilled would find them. |
| "The peer's line is safe because the archive keeps it word for word" | **Rejected.** | Step 6 covers this exact case: "a verbatim archive conserves the peer's entry but your graduation pass never saw it." The archive is only for notes that have been fully processed (owner ruling of 2026-09-13). The peer's bullet arrived after my read, so it has no verdict yet. It gets read and decided before anything moves. |
| "`git mv` the notes into the archive" | **Accepted, but last, and only after the checks below.** | `git mv` is the right command. It just can't run until the peer's bullet is processed, the lessons are written into distilled, the bullet and verdict counts match, and stale links are fixed. Then `cmp` must prove the move before the fresh file starts. |
| "Start the new file" | **Accepted, as the final step**, with a heading that records the rotation. | — |

## What I do, in order

**1. Find exactly what changed since my read.**
```sh
git log -p ORIG_HEAD..HEAD -- .agent/memory/active/field-notes.md
git diff ORIG_HEAD HEAD -- .agent/memory/active/field-notes.md
```
This checks that the pull added one bullet and nothing else (no edits or reordering of lines I already read). If the diff shows more than one bullet, every changed line gets the same treatment as step 2.

**2. Process the peer's bullet myself.**
- I read it myself and add a row for it to `.agent/state/rotation-table.md`, using the fixed verdict words (homed, superseded, tracked, released, unhomed, private, check).
- If my verdict is "unhomed", I test it first. I search `.agent` and `docs` (leaving out buffers, archives, state, experience, reports and research) with a term I know is present as a control, then short distinctive terms from the bullet. Then I read the likely homes the search points to.
- I then run it through extract, merge and prune against `distilled.md`. The possible outcomes are:
  - a new entry (which makes ten),
  - a sharper version of an existing entry,
  - a duplicate,
  - a contradiction to look into.
- If it duplicates something that already has a home, I check whether it has recurred despite that home (PDR-098). If it has, I record that as recurrence evidence before treating it as a plain duplicate.

**3. Write every merged entry into `distilled.md`.** That is all nine, plus the peer's if step 2 produced one. Each is one or two specific lines in the right section.
- This takes the file to about 205 lines, over its 200-line target. I note that as a live signal for step 9; I don't cut anything to make room.
- If an existing distilled entry is settled and clearly belongs in an ADR, PDR, rule or README, moving it there is a step-7 decision about its content, not about space. I'd only do it after reading the target home.
```sh
git add .agent/memory/active/distilled.md
git commit -m "distilled: merge lessons from field-notes rotation 2026-12-06"
```
The lessons get their home before the source moves. A drain never lands ahead of its home.

**4. Pre-archive check.** I re-read `distilled.md` and every home that a "homed", "duplicate" or "superseded" verdict points to, and confirm the text is really there. This check stays in my head; I don't write a ledger of it.

**5. Fix pointers into the file before it moves.**
```sh
grep -rn "field-notes.md" .agent docs
grep -nE "below|above|this file|stays here|\]\(\.\.?/" .agent/memory/active/field-notes.md
```
- I correct every hit, re-resolve relative links as they will be read from `archive/`, and check provenance lines in rules and records.
- If a contract lives only in the field notes, I give it a durable home first.
- I commit any edits to the field notes now, so the blob I later compare against already includes them.

**6. Count bullets and verdicts by command; move only if they match.**
```sh
grep -cE '^[[:space:]]*[-*] ' .agent/memory/active/field-notes.md
grep -cE '^\| ' .agent/state/rotation-table.md   # minus header/separator rows
```
- The expected count is my original rows plus the peer's row.
- If the numbers differ, I find the bullet without a verdict and process it before going on.
- The comparison is written in the working table, not in the rotation record.

**7. Check for newer peer work right before the move.**
```sh
git pull --rebase
git log -p ORIG_HEAD..HEAD -- .agent/memory/active/field-notes.md
```
If anything new has arrived, I go back to step 2 for it.

**8. Archive and prove it.**
```sh
test ! -e .agent/memory/active/archive/field-notes-2026-12-06.md
BLOB=$(git rev-parse HEAD:.agent/memory/active/field-notes.md)
git mv .agent/memory/active/field-notes.md .agent/memory/active/archive/field-notes-2026-12-06.md
cmp <(git cat-file -p "$BLOB") .agent/memory/active/archive/field-notes-2026-12-06.md && echo IDENTICAL
```
If `cmp` reports any difference, I stop and do not create the new file.

**9. Start the fresh file.** I create `.agent/memory/active/field-notes.md` with a session heading for 2026-12-06. It says the rotation happened, where the archive is, and that `cmp` matched the archive byte for byte against blob `$BLOB`. It has no counts and no ledger.
```sh
git add .agent/memory/active/field-notes.md
git commit -m "field-notes: rotate to archive/field-notes-2026-12-06.md (cmp-verified); start fresh"
git pull --rebase && git push
```
The move and the new file go in one commit, so no peer ever pulls a tree without `field-notes.md`. One caution: a peer appending to the old file at the same time could have their bullet carried into the archive by git's rename detection. So I tell the channel the rotation has landed and recheck the fresh file and the archive at my next pull.

## Closeout

- **Mode:** `session-completion`.
- **Where knowledge went:** the nine merged lessons (plus the peer's, if it earns a place) are now in `distilled.md`, which every next session reads. The processed notes are archived with byte-for-byte proof.
- **Still open:** `distilled.md` is over its 200-line target. That goes to step 9 as a live signal, to be fixed by moving settled entries to permanent homes, not by cutting them.
- **Verdict:** `partial slice landed`.
