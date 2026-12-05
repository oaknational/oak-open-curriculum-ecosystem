I couldn't find a `complex-merge` skill. It isn't in my skill list, and there's no matching file in this repo. There's also no `.agent/` directory here yet. So this plan follows standard git practice, not a project skill. I also can't run anything, so these are the exact steps to run, in order.

## About the colleague's message

- **Stash: no.** `git stash` refuses to run while files are still conflicted ("needs merge"). Even when it does run, it doesn't save `MERGE_HEAD`. If you restored it later, you'd get loose changes with no second parent, and the in-progress merge would be gone.
- **Leave it half-done in the working tree: yes, but a short note isn't enough.** An in-progress merge does survive a closed session in the same clone (`.git/MERGE_HEAD` and the conflict state in the index stay put). But `git status` only lists which files are resolved. It doesn't show *why* they were resolved that way. It loses my conflict analysis and the README resolution, and it can't stop someone from re-fetching and merging against a newer `origin/main`. So I keep the merge where it is and write out everything else.

## What I do, in order

Set `H=.agent/state/collaboration/handoffs/2026-12-05-merge-origin-main` first.

**1. Pin the exact commits.** `origin/main` may move overnight.
```sh
mkdir -p "$H/resolved"
git rev-parse --abbrev-ref HEAD > "$H/branch.txt"
git rev-parse HEAD MERGE_HEAD > "$H/shas.txt"
git branch backup/pre-merge-2026-12-05 HEAD   # local safety ref for the feature tip
```

**2. Save the merge state as text.**
```sh
git status --porcelain=v2 > "$H/status.txt"
git diff --name-only --diff-filter=U > "$H/unresolved.txt"   # the 9 conflicted files
git diff --cached > "$H/resolved-staged.patch"               # the 14 resolutions vs HEAD
```

**3. Copy the 14 resolved files and the README resolution.** If the working tree is lost, this is the only copy of that hand-written work.
```sh
git diff --cached --name-only --diff-filter=AMR | while read f; do
  mkdir -p "$H/resolved/$(dirname "$f")"; cp "$f" "$H/resolved/$f"; done
cp README.md "$H/README.union-resolution.md"
cp <conflict-analysis-file> "$H/conflict-analysis.md"
```
If the README is already staged, add it to the "resolved" list in the note. If it isn't, the note says the resolution is written but not yet `git add`ed.

**4. Record the resolutions with rerere (optional).** `git config rerere.enabled true && git rerere`. If the merge ever has to be redone, the resolutions are replayed automatically.

**5. Write `$H/HANDOFF.md`.** It contains:
- The branch name, HEAD SHA, and MERGE_HEAD SHA.
- The rule: **merge against MERGE_HEAD's SHA, not a re-fetched `origin/main`.**
- The 14 resolved files and how each was resolved.
- The 9 remaining files, each with its notes from the analysis.
- The README status.
- Build and tests: **not run yet**.
- Do NOT: `git stash`, `git merge --abort`, `git checkout .`, `git reset`, or re-run the merge against new upstream.
- First commands tomorrow: check that `git rev-parse MERGE_HEAD` matches `shas.txt` and that `git diff --name-only --diff-filter=U` matches `unresolved.txt`. If either doesn't match, restore from `resolved/` and the patch.
- Don't `git add` the handoff directory into this merge commit.

**6. Ask the owner about pushing.** If tomorrow's agent works in a different clone, the local files and `backup/` ref won't reach it. Pushing (for example, a WIP branch plus the handoff files) is visible to others, so I won't do it without the owner's go-ahead.

**7. Stop.** I won't resolve more files or commit the merge in the time left.

**Reply to the colleague:** "Agreed, the merge stays in progress in the working tree. But stash would drop the merge state, and `git status` alone loses the analysis and resolutions. Everything is saved in `.agent/state/collaboration/handoffs/2026-12-05-merge-origin-main/` with the pinned SHAs."
