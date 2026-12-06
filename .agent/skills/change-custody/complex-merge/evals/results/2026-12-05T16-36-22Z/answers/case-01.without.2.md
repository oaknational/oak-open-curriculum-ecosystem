The complex-merge skill isn't available in this session. It isn't in my skills list and isn't in the repo, so I followed the same approach myself. As you said, I can't run anything here, so these are the exact commands I would run, in order.

## What I decide about the colleague's message

- **Leaving the merge in the working tree: yes, but not as the only record.** `git status` shows which files are conflicted. It doesn't show my conflict analysis, the README resolution, which "resolved" files were judgment calls, or which commit `origin/main` pointed to. One `git merge --abort`, `reset --hard`, `checkout`, or `clean` tomorrow would wipe all of it. I keep the merge in progress and also save everything somewhere that survives those commands.
- **Stash: no.** `git stash` refuses to run while files are still conflicted (it reports "needs merge"). Even when it does run, it doesn't save the in-progress merge itself, so the next agent would lose the merge, not resume it.

## Steps, in order (about 10 minutes)

**0. Stop resolving.** I won't start on any of the 8 remaining files now.

**1. Record the merge state and pin the exact commits** (`origin/main` may move overnight):
```sh
D=.agent/state/collaboration/handoffs/2026-12-05-merge-origin-main
mkdir -p "$D"
{ echo "HEAD=$(git rev-parse HEAD)"; echo "MERGE_HEAD=$(git rev-parse MERGE_HEAD)"; \
  echo "BASE=$(git merge-base HEAD MERGE_HEAD)"; echo "BRANCH=$(git branch --show-current)"; } > "$D/refs.txt"
git diff --name-only --diff-filter=U > "$D/unresolved.txt"     # the conflicted files
git diff --cached --name-only        > "$D/staged-resolved.txt"
git ls-files -u                      > "$D/unmerged-index-stages.txt"
git status --porcelain=v1            > "$D/status.txt"
```

**2. Save my work as files:**
- `$D/conflict-analysis.md`: the full analysis, as written.
- `$D/README.union-resolution.md`: the hand-written README resolution.

Then I apply the README resolution to the working tree and stage it with `git add README.md`. That makes 15 files resolved and 8 still conflicted. If I'm not sure it's final, I skip this and the note says it was saved but not applied.

**3. Write the handoff note `$D/HANDOFF.md`:**
- The state: "Merge of `origin/main` (MERGE_HEAD in refs.txt) into `<branch>` is in progress. 15 files resolved, 8 still conflicted (listed in unresolved.txt)."
- For each of the 8 files, the strategy from the analysis. For resolved files, which ones were judgment calls that need review.
- Don't run `merge --abort`, `reset`, `checkout`, `stash`, or `clean -fd` in this working tree.
- **How to resume:**
  - If the tree is intact: `git status` should still show "You have unmerged paths". Resolve the 8 files, `git add` them, build and test, then `git commit`.
  - If the tree is lost: `git checkout <BRANCH>` and `git merge <MERGE_HEAD sha>`. Use the pinned SHA, not `origin/main`. Then restore the finished files with `git checkout refs/wip/merge-origin-main-2026-12-05 -- $(cat $D/staged-resolved.txt) README.md` and continue with the 8.

**4. Save a snapshot commit without touching the real index or the merge.** This uses a separate, temporary index file:
```sh
H=$(git rev-parse HEAD); M=$(git rev-parse MERGE_HEAD)
export GIT_INDEX_FILE="$(git rev-parse --git-dir)/wip-handoff-index"
git read-tree HEAD && git add -A .      # includes the handoff dir; the 8 files are saved with their conflict markers
T=$(git write-tree); unset GIT_INDEX_FILE
C=$(git commit-tree "$T" -p "$H" -p "$M" -m "WIP partial merge of $M: 15/23 resolved, 8 still have markers. See .agent/state/collaboration/handoffs/2026-12-05-merge-origin-main/HANDOFF.md")
git update-ref refs/wip/merge-origin-main-2026-12-05 "$C"
```
This adds no commit to the branch and leaves the merge in progress.

**5. Check it worked:**
```sh
git status | head -3                                   # still "All conflicts fixed but you are still merging"? No: must still show unmerged paths
git ls-tree -r --name-only refs/wip/merge-origin-main-2026-12-05 | grep handoffs/2026-12-05
git show refs/wip/merge-origin-main-2026-12-05:README.md | grep -c '<<<<<<<'   # expect 0
```

**6. Push the snapshot only if you approve.** `git push origin refs/wip/merge-origin-main-2026-12-05` publishes it. The next agent needs it if they work on a different machine. I'd ask you first.

**7. Tell you before closing:** "The merge is still in progress. Nobody should touch this working tree. Everything is saved in the handoff folder and in `refs/wip/merge-origin-main-2026-12-05`."
