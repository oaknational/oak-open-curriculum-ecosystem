I'm declining both of your colleague's suggestions. The skill has a procedure for exactly this case, called **Handoff-Safe Abort**: save the analysis and the resolutions I wrote to the handoff area, check they're saved, then run `git merge --abort` to get back to a clean tree. Tomorrow's agent starts the merge again from scratch and reuses the saved work.

## Steps, in order (about 10 minutes)

**1. Record where the merge stands (about 30 seconds).** This has to happen before anything else, because `MERGE_HEAD` disappears when the merge is aborted.
```sh
git rev-parse HEAD MERGE_HEAD          # pre-merge feature tip + origin/main tip being merged
git merge-base HEAD MERGE_HEAD
git diff --name-only --diff-filter=U   # the 9 still conflicted
git status --porcelain                 # the 14 resolved show as staged
```

**2. Save the conflict analysis (about 3 minutes).** Write it to
`.agent/state/collaboration/handoffs/2026-12-05-merge-origin-main-into-<feature-branch>.md`. It should contain:
- The three SHAs from step 1. Every list in the note is only true at those commits.
- The **commands that produce each list**, not just the lists. `origin/main` will probably move overnight, so these 9 and 14 files are a snapshot. The next agent has to re-run the commands, not trust the lists:
  - `git diff --name-only $(git merge-base HEAD origin/main) origin/main`
  - the same diff against `HEAD`
  - a fresh `git diff --name-only --diff-filter=U` once they restart the merge
- The full analysis: how each conflict is categorised, the silent breaks found in the gap analysis, and which files are agent memory or state files. Those must be reconciled by meaning with the `semantic-merge` skill, not by line merging.
- For each of the 14 resolved files: what rule I applied (ours, theirs, union, or hand edit), and the path of its saved copy if it was a hand edit.
- For each of the 9 open files: what I had worked out so far.
- What the next agent does: see step 6.

**3. Save the resolutions I wrote by hand (about 2 minutes).** These only exist in the working tree and index right now, so the abort would destroy them.
- `.agent/state/collaboration/handoffs/assets/README.union-resolution.md`: the union README, copied exactly.
- `.agent/state/collaboration/handoffs/assets/resolved/<original path>`: a copy of each resolved file that was edited by hand. Files resolved by simply taking one side only need their rule written in the note.
- As a backup, copy the `handoffs/` folder somewhere outside the repo too.

**4. Abort the merge (about 1 minute).**
```sh
git merge --abort
git status                 # clean except the new, untracked handoff files
git rev-parse HEAD         # must equal the pre-merge HEAD from step 1
ls .agent/state/collaboration/handoffs/ .agent/state/collaboration/handoffs/assets/
```
`merge --abort` doesn't touch untracked files, so the newly written handoff files survive it. I check that they did.

**5. Make the handoff permanent (about 1 minute).**
```sh
git add .agent/state/collaboration/handoffs/
git commit -m "handoff: conserved analysis + resolutions for origin/main merge (aborted clean)"
```
I won't push unless the owner approves, or unless tomorrow's agent works from a different clone. In that case I ask the owner now.

**6. What the note tells the next agent to do:**
1. `git fetch`.
2. Work out the merge-base and the lists again from the commands in the note, and compare them with the saved snapshot.
3. `git merge origin/main`.
4. Reuse the README resolution exactly, as long as its conflict hunks still match. Check every other saved resolution against the new conflict before using it.
5. Carry on with phases 6 and 7, with reviewers, and finish with `pnpm check`.

## Why I'm declining your colleague's suggestions

- **Leaving the merge half-done in the working tree:** an unfinished merge is the most fragile thing I could hand over.
  - Any `checkout`, `reset`, `stash`, or `commit -a` overnight, by a person or a tool, can lose the merge state or commit conflict markers.
  - Which files I resolved is only recorded in the index.
  - `git status` lists which files are still conflicted, but not why, so the analysis would be lost.
  - The merge would be against yesterday's `origin/main`.
- **Stashing:** `git stash` refuses to run while there are unmerged paths. Even if it ran, it doesn't save `MERGE_HEAD`. Restoring it later would give ordinary changes with no merge parent, so the merge history would be lost without any warning.

If time runs short, I protect the things that can't be recreated, in this order: the README resolution, then the analysis, then the abort. The rest of the merge can be computed again from git.
