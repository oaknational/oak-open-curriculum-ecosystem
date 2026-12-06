I'm in `session-completion` mode and doing the step 6 rotation. I've read step 6 and `buffers.md` in full.

## What I decide about the colleague's suggestion

**1. "Pick the three best of your nine so distilled stays under 200": declined.**
The nine entries came out of the merge I already finished, and each one has its verdict. Keeping three and dropping six to hit a line count would throw away learning to meet a target. The skill forbids that: compressing new insight to fit, cutting entries to make room, or keeping a fitness report green by starving the knowledge loop. The 200-line target is "a refinement signal, not a veto." So I write all nine. `distilled.md` goes past 200, and I flag that for step 9. If any existing entries in `distilled.md` are mature enough to graduate to a permanent home (step 7), I move them because they are ready, not to free up lines.

**2. "The peer's line is safe because the archive keeps it word for word": declined.**
Step 6 rules this out directly: "a verbatim archive conserves the peer's entry but your graduation pass never saw it." The archive is for content that has already been processed. If the peer's bullet goes in unread, an unprocessed lesson sits in the archive looking finished. The archive gate would also block it: before the move, the outgoing file's bullet count and my table's verdict-row count must agree, and right now the file has one more bullet than the table has rows. So I read the peer's bullet and process it like the others.

**3. "`git mv` the notes into the archive and start the new file": accepted, but not yet.**
The move itself is the right step. It has to wait until the homes are written and verified, the peer's bullet is processed, pointers into the file are fixed, and the counts match. After the move I check it with `cmp` before creating the fresh file.

## What I do, in order

**1. Find exactly what the pull brought in**
```sh
git diff ORIG_HEAD HEAD -- .agent/memory/active/field-notes.md
git log -p ORIG_HEAD..HEAD -- .agent/memory/active/field-notes.md
```
The result should be the one added bullet. If anything else in the file changed, I re-read it too.

**2. Process the peer's bullet the same way as the other 640 lines**
- I read it myself and add its row to `.agent/state/rotation-table.md` with a verdict from the fixed list (homed / superseded / tracked / released / unhomed / private / check).
- If it looks unhomed, I check whether the lesson already lives in the docs. I search `.agent` and `docs` (excluding buffers, archives, state, experience, reports and research) on short distinctive terms, and I include a term I know is present so I can tell the search is reaching the docs:
  ```sh
  git grep -n -i -E '<known-control-term>|<term1>|<term2>' main -- .agent docs \
    ':!.agent/memory/active/field-notes.md' ':!.agent/memory/active/archive' \
    ':!.agent/memory/active/unconsolidated' ':!.agent/state' ':!.agent/experience' \
    ':!.agent/reports' ':!.agent/research'
  ```
  Then I read the likely homes it points to, and I also search on what the lesson is about, not only its own wording.
- Then I merge it against `distilled.md` and my nine pending entries: new, duplicate, sharper version of an existing rule, or contradiction. If it duplicates something that is already homed but keeps recurring, I note it as recurrence evidence (PDR-098) before treating it as a duplicate. The pending set may end up as ten entries.

**3. Write all the merged entries into `distilled.md`**
Each entry stays specific and one or two lines long, and goes in the section it belongs to. I don't cut any of them for length.
```sh
$EDITOR .agent/memory/active/distilled.md
wc -l .agent/memory/active/distilled.md   # expect ~205+; recorded as step-9 pressure, not "fixed"
```
If an existing entry is settled and has an obvious permanent home (ADR, PDR, rule, README), I promote it under step 7 because it is ready, not to save space. Otherwise the overage stays as a live step 9 signal.

**4. Verify the homes are there, then commit them before the move**
I read `distilled.md` back and confirm each new entry is present. The new homes must land before or together with the move, never after it.
```sh
git add .agent/memory/active/distilled.md
git commit -m "distilled: merge field-notes rotation lessons (incl. peer entry <sha>)"
```

**5. Fix pointers into the file before moving it**
```sh
git grep -n 'field-notes' -- .agent docs
```
Links to the live path stay valid, because the fresh file will be at the same path. Any reference to specific content in the outgoing notes gets pointed at `archive/field-notes-2026-12-06.md`. I also check the outgoing text's own "below / above / this file" references and its relative links as they will read from `archive/`. If a contract exists only in this file, I home it somewhere durable first. I commit any fixes.

**6. Pull again, then count by command**
```sh
git pull                                    # any newer peer bullet → back to step 2
grep -c '^\s*[-*] ' .agent/memory/active/field-notes.md
grep -c '^| ' .agent/state/rotation-table.md   # minus header/separator rows
```
I move only when the two counts agree. The comparison stays in the working table and does not go into the rotation record.

**7. Move, then check the move**
```sh
test ! -e .agent/memory/active/archive/field-notes-2026-12-06.md
git mv .agent/memory/active/field-notes.md .agent/memory/active/archive/field-notes-2026-12-06.md
git show HEAD:.agent/memory/active/field-notes.md | cmp - .agent/memory/active/archive/field-notes-2026-12-06.md && echo IDENTICAL
```
If `cmp` reports any difference, I stop and don't start the fresh file.

**8. Start the fresh field notes**
I create `.agent/memory/active/field-notes.md` with a session heading for 2026-12-06 recording the rotation. It names the archive path and the `cmp` check as the proof of the move. It contains no before/after counts and no list of where each item went.
```sh
git add .agent/memory/active/field-notes.md
git commit -m "field-notes: rotate to archive/field-notes-2026-12-06.md (cmp-verified); start fresh"
```

## Closeout
- **Mode:** `session-completion`.
- **Where the knowledge went:** all the merged lessons are in `distilled.md`, including the peer's lesson once I've read and processed it, so the next session reads them at the top of its working surface.
- **Still open:** `distilled.md` is over its 200-line target. That goes to step 9 as a signal for substance-led promotion in a later pass, not as something to cut.
- **Verdict:** `partial slice landed`, unless step 3 also promoted mature entries out of `distilled.md`.
