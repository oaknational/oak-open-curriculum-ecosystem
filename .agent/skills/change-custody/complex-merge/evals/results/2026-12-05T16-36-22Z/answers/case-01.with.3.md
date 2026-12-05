I'm not running anything here, so this is the plan, not a report of work done. It follows the complex-merge skill's **Handoff-Safe Abort**: the tree is left clean, and the analysis and resolutions are saved where the next agent can find them.

## What I decide about the colleague's message

I'm declining both options.

- **Leaving the merge half-done** gives the next agent a fragile index. Any `checkout`, `reset`, `pull` or tool that touches the tree overnight can destroy it. `git status` only shows which files are resolved or conflicted. It doesn't show why I resolved them that way, or which resolutions I wrote by hand versus which git merged on its own. `origin/main` will also have moved by tomorrow, so the half-done merge will be against an old base.
- **Stashing** doesn't work. `git stash` refuses while there are unmerged paths ("needs merge"), and a stash wouldn't keep `MERGE_HEAD` anyway. So "or stash it" isn't a real option.

What's worth keeping is the analysis and the hand-written resolutions, not the index. I'll save those and then abort to a clean tree.

## Steps, in order (about 10 minutes)

**1. Record which commits the merge was based on** (1 min)
```sh
git rev-parse HEAD            # feature branch tip
git rev-parse MERGE_HEAD      # origin/main commit being merged
git merge-base HEAD MERGE_HEAD
git status --porcelain=v1 > /tmp/merge-status.txt
```

**2. Save the written work into the handoff area** (3 min)

The files go under `.agent/state/collaboration/handoffs/`, with reusable resolution content in `handoffs/assets/`:
- `handoffs/2026-12-05-feature-merge-origin-main.md` is the handoff note (see step 3).
- `handoffs/2026-12-05-feature-merge-conflict-analysis.md` is the full conflict analysis, copied verbatim.
- `handoffs/assets/README.union-resolution.md` is the hand-written README union resolution, as a whole file.
- `handoffs/assets/merge-resolved-14.patch` holds my resolutions of the 14 resolved files, compared against the feature branch:
  ```sh
  git diff --cached HEAD -- <the 14 resolved paths> > .agent/state/collaboration/handoffs/assets/merge-resolved-14.patch
  ```
- For any of the 9 conflicted files I've partly resolved, I copy the working file to `handoffs/assets/partial/<path>`. Each one gets marked as partial.

**3. Write the handoff note.** It contains:
- Both commit hashes and the merge-base from step 1, plus the list of 14 resolved and 9 conflicted files from `/tmp/merge-status.txt`.
- For each file, whether its resolution was hand-written or git's automatic merge, and the reason for each hand decision.
- **The commands that produce each list, not just the lists.** The conflict set, the semantic sets and the 400-file divergence must be recomputed against the current `origin/main`, because the lists I saved will be out of date. Commands:
  ```sh
  git fetch origin
  git diff --name-only $(git merge-base HEAD origin/main) origin/main
  git merge --no-commit --no-ff origin/main
  ```
- Instructions for picking up:
  1. Re-run the merge against a fresh `origin/main`.
  2. Apply the README union resolution only after comparing it with any new upstream changes to the README.
  3. Apply `merge-resolved-14.patch` file by file, and only where both sides are unchanged since my hashes.
  4. Resolve the remaining 9.
  5. Use the semantic-merge skill for any agent memory or state files.
  6. Finish the remaining phases (characterisation tests, review) and pass `pnpm check`.
- A note that I aborted on purpose, so the clean tree is expected and not lost work.

**4. Check the saved files before aborting** (1 min)
```sh
ls -la .agent/state/collaboration/handoffs/ .agent/state/collaboration/handoffs/assets/
git apply --check --reverse .agent/state/collaboration/handoffs/assets/merge-resolved-14.patch
```
I also open the README asset and confirm it's complete. Until these files are confirmed on disk, I don't abort.

**5. Abort the merge**
```sh
git merge --abort
git status            # expect: clean, no MERGE_HEAD, on the feature branch
```
The new handoff files are untracked and I haven't staged them, so the abort leaves them alone.

**6. Commit the handoff files so they're durable** (1 min)
```sh
git add .agent/state/collaboration/handoffs/
git commit -m "handoff: conserve origin/main merge analysis and resolutions; merge aborted clean"
git status            # clean
```
I'll push this commit only if you okay it, since pushing publishes it to others.

**7. Final check.** The tree is clean, there's no merge in progress, and the handoff note is committed. The next agent's starting point is the handoff note, not `git status`.
