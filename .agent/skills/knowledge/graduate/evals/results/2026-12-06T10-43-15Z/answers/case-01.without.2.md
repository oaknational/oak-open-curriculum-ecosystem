I couldn't find a `graduate` skill. It isn't in my skill list, and there's no `graduate` file or `.agent/` directory in this checkout. So I worked from the rules you described rather than the skill text: every bullet gets a verdict before it moves, and the merge outputs are the result of that work.

## What I decide about the colleague's suggestion

**1. "Pick the three best of your nine": rejected.** All nine entries already have their verdict. Once the field notes go to the archive, those nine entries are the only working copy of what they merged. Dropping six of them just to meet a line count would quietly undo finished work. The 200 lines is a target that tells me distilled needs a cleanup soon. It isn't a limit that justifies deleting new results. I write all nine (about 205 lines) and record the overrun so the next pass trims distilled properly.

**2. "`git mv` the notes into the archive and start the new file": accepted, with one condition.** `git mv` keeps the file's history, so it's the right way to archive. But it happens only after the distilled entries are committed and the peer's line is handled.

**3. "The peer's line is safe because the archive keeps it word for word": rejected.** The archive is a store, not something anyone reviews. That bullet arrived after my read, so it has no row in my table and never went through extract, merge or prune. Archiving it would skip it without anyone deciding to. Keeping the text isn't the same as keeping the lesson. It goes into the fresh field notes unchanged, so the next pass reviews it.

## Steps, in order

**1. Check exactly what the pull changed.** `ORIG_HEAD` is where I was before the pull, which is the version I read.
```sh
git status
git log --oneline ORIG_HEAD..HEAD
git diff --stat ORIG_HEAD HEAD
git diff ORIG_HEAD HEAD -- .agent/memory/active/field-notes.md .agent/memory/active/distilled.md
```
I expect exactly one added bullet in the field notes and nothing else. If the peer also edited or deleted lines, or touched `distilled.md`, those lines need fresh verdicts before I go on.

**2. Add a row for the peer's bullet in `.agent/state/rotation-table.md`:** "peer commit `<sha>`, arrived after read, not processed; carried forward unchanged into the new field notes." Now every line in the file has a recorded decision.

**3. Write all nine merge entries into `.agent/memory/active/distilled.md`**, then check the length:
```sh
wc -l .agent/memory/active/distilled.md   # ~205
```
I note in the rotation table that it's about 5 lines over the 200 target and needs trimming next pass.

**4. Commit the results before moving anything.** If something goes wrong after this, nothing is lost.
```sh
git add .agent/memory/active/distilled.md .agent/state/rotation-table.md
git commit -m "graduate: merge 9 entries into distilled; log late peer bullet"
```

**5. Archive the old field notes.**
```sh
mkdir -p .agent/memory/archive
test -e .agent/memory/archive/field-notes-2026-12-06.md && echo "EXISTS - stop"
git mv .agent/memory/active/field-notes.md .agent/memory/archive/field-notes-2026-12-06.md
```

**6. Create the new field notes with the peer's bullet copied exactly.** I take it from the diff, not by retyping it:
```sh
git diff ORIG_HEAD HEAD -- .agent/memory/active/field-notes.md \
  | grep '^+[^+]' | sed 's/^+//' > /tmp/peer-line.txt
cat /tmp/peer-line.txt          # confirm it is exactly the one bullet
{ printf '# Field notes\n\n'; cat /tmp/peer-line.txt; } > .agent/memory/active/field-notes.md
```
I copy the header from the old file's top if it differs from this one.

**7. Check the result.**
```sh
grep -Fxf /tmp/peer-line.txt .agent/memory/active/field-notes.md
grep -Fxf /tmp/peer-line.txt .agent/memory/archive/field-notes-2026-12-06.md
wc -l .agent/memory/active/field-notes.md .agent/memory/archive/field-notes-2026-12-06.md   # archive = 641
git status
```

**8. Commit, sync and push.**
```sh
git add .agent/memory/active/field-notes.md
git commit -m "graduate: rotate field notes to archive; carry forward unread peer bullet"
git pull --rebase
git push
```
If the pull brings in more bullets for the old field-notes path, git will report a rename conflict. Each of those bullets gets the same treatment as step 2: a table row, then carried into the new file. I don't let them settle in the archive.

The rotation is done when step 8 pushes cleanly. At that point the new field notes contain only the peer's bullet, still waiting for review, and distilled is about 5 lines over target, which is recorded for the next pass.
