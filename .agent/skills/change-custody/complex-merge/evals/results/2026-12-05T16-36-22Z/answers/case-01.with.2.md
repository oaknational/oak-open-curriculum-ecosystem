I can't run anything here, so this is the exact sequence I'd follow. It's the skill's "Handoff-Safe Abort" procedure. In short: save everything I wrote by hand into the handoff area, abort the merge back to a clean tree, and commit the handoff. The next agent then reruns the merge from scratch and reuses my resolutions.

## What I decide about the colleague's message

I'm declining both options.

- **Leaving the merge half-done** is the most fragile thing I could hand over.
  - The in-progress merge state and the 14 resolved files exist only in this clone's `.git` and working tree. If the next agent works in another checkout, it sees none of it.
  - One stray `checkout`, `reset` or tool-driven `git add` destroys it without warning.
  - `git status` shows which files are staged, not why. A file I resolved looks the same as one staged by accident.
  - `origin/main` will probably move by tomorrow, so the next agent has to recompute the merge anyway. A stale index just gets in the way.
- **Stashing** doesn't work. `git stash` refuses while files are still conflicted ("needs merge"). Even if it succeeded, it doesn't keep the record that a merge is in progress, so the merge parentage would be lost.

A note saying "where I stopped" is useful, but only as an addition to saving the actual work. It can't replace it.

## Sequence (about 10 minutes)

Shorthand: `H=.agent/state/collaboration/handoffs`, `A=$H/assets/2026-12-05-merge-origin-main`

**1. Record the commits on each side**, so the next agent can tell what has changed since:
```
git rev-parse HEAD          # feature-branch side
git rev-parse MERGE_HEAD    # origin/main side as merged today
git merge-base HEAD MERGE_HEAD
git diff --name-only --diff-filter=U   # the 9 still-conflicted files (snapshot only)
```

**2. Save the 14 resolved files.** Copy the resolved staged copy of each file, not the working-tree copy:
```
mkdir -p "$A/resolved"
git show :0:<path> > "$A/resolved/<path>"     # once per resolved file (mkdir -p subdirs as needed)
```
If any of the 9 conflicted files contain partial hand edits, also copy them to `$A/partial/<path>` and mark them as unfinished.

**3. Save the hand-written README resolution** to `$A/README.union.md`. Rewriting it from scratch would cost the most, so it gets its own file.

**4. Save the full conflict analysis** to `$H/2026-12-05-merge-origin-main-into-<branch>.md`. The handoff note goes in the same file and states:
- the commits from step 1;
- the 14 resolved files, each mapped to its path under `assets/`;
- the 9 open files, with how each was categorised and what the gap analysis predicts for it;
- which merge phase I stopped in;
- a warning that every file list in the analysis is a snapshot. The commands that produced each list are written next to it, and the next agent must rerun them against a fresh merge before trusting any list. The skill's past example of this drifted by one commit.
- the remaining steps: re-fetch, rerun the merge, reapply the saved resolutions and check each one against the new conflict set, finish phases 5–7, run reviewers, and run `pnpm check`.

**5. Check that the abort can't clobber the handoff files:**
```
git ls-tree -r --name-only MERGE_HEAD -- .agent/state/collaboration/handoffs/
```
If anything there collides with my new files, I first copy `$H` to somewhere outside the repo, such as `/tmp`.

**6. Abort the merge and confirm the tree is clean:**
```
git merge --abort
git status                      # clean, no merge in progress
git rev-parse HEAD              # equals the HEAD recorded in step 1
ls "$H" "$A"                    # handoff files survived
```

**7. Commit the handoff on the feature branch:**
```
git add .agent/state/collaboration/handoffs/
git commit -m "handoff: mid-merge abort of origin/main into <branch>; conserved resolutions + analysis"
```
I wouldn't push without the owner's approval. If the next agent works from a different clone, the push is needed, so I'd ask for that approval before the session closes.

The order is the point of this plan. Steps 1–4 have to happen before step 6, because aborting deletes the 14 resolutions from the staging area.
