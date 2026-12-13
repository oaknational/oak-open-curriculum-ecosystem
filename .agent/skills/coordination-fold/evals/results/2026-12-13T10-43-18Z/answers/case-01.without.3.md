I couldn't find a `coordination-fold` skill. It isn't in my skill list, I found no copy under `.claude/skills` in this checkout, and my wider searches were blocked by the permission mode. So I can't follow the skill's own rules. That matters because the fold rules that make this tricky (the merge method, the bot's role, how the records commit is carried forward, the `agent-tools` subcommands) would come from that skill. Below is what I'd do using plain git and `gh`. I've left out any `agent-tools` subcommands rather than guess their names. If you can point me at the skill file, I'll redo this against it.

## 1. Before the opening push

1. **Leave Briar's file alone.** I would not stage, commit, stash, `git checkout --` or `git restore` `.agent/memory/operational/threads/search.thread.md`. It's another seat's unfinished work, and all of those would either take it over or destroy it.
2. **Confirm that nothing of Briar's is staged and that I'm pushing only my own commits:**
   ```
   git diff --cached --name-only            # expect empty
   git status --porcelain                   # expect only " M .agent/memory/operational/threads/search.thread.md"
   git log --oneline origin/coordination/2026-12-02-a1b2c3..HEAD
   git diff --name-only origin/coordination/2026-12-02-a1b2c3..HEAD   # must not list search.thread.md
   ```
   A push only sends commits, so a working-tree edit can't go out with it. These checks prove that.
3. **Tell Briar on the comms stream** that the fold is starting and the branch will rotate. Their half-written row in `search.thread.md` is uncommitted in the primary checkout, and I won't touch it. Ask them to finish the row and commit it by explicit path (`git commit -- .agent/memory/operational/threads/search.thread.md`), or tell me to wait. Don't block the push on their answer, because the push doesn't include their file.
4. **Push:**
   ```
   git push origin coordination/2026-12-02-a1b2c3
   ```
   Plain push only, no `--force`.

## 2. Merging PR 412

1. Check the PR state:
   ```
   gh pr view 412 --json isDraft,mergeable,mergeStateStatus,headRefOid,statusCheckRollup,reviewDecision
   ```
   The `headRefOid` must equal `git rev-parse origin/coordination/2026-12-02-a1b2c3`.
2. Before merging, check again that `search.thread.md` isn't in the PR diff (`gh pr diff 412 --name-only`). If Briar has committed their row by now, it goes in as their own commit.
3. Mark the PR ready (`gh pr ready 412`), then merge it with a merge commit, pinned to the head SHA I checked:
   ```
   gh pr merge 412 --merge --match-head-commit <headRefOid>
   ```
   - I'd use a real merge commit, not squash or rebase. That way the branch's commits become ancestors of `main`, so "is it merged?" can be proven later with `git merge-base --is-ancestor`.
   - I would not use `--admin` or bypass branch protection. The settle-ready verdict doesn't give me permission to skip required checks.
   - Being able to mint the merge bot's token doesn't change any of this. I'd merge as the bot only if the skill or repo setup says the bot is the merger. Even then it's the same merge-commit call, pinned to the SHA: `PUT /repos/example-org/estate/pulls/412/merge` with `merge_method=merge`, `sha=<headRefOid>`.
4. Confirm the merge:
   ```
   gh pr view 412 --json state,mergeCommit
   git fetch origin
   git merge-base --is-ancestor <headRefOid> origin/main && echo merged
   ```

## 3. The records commit made after the merge

That commit is on the folded branch's local tip and isn't in `main`, so deleting the branch now would lose it. I'd carry it onto the successor branch:

1. Look at it, and confirm it's the only commit missing from `main`:
   ```
   git log --oneline origin/main..coordination/2026-12-02-a1b2c3
   git show --stat <sha>
   ```
2. Ask its author on the comms stream to agree to it moving to the successor branch, so it isn't lost and isn't recorded twice.
3. On the successor branch (already cut from `origin/main` and pushed):
   ```
   git switch <successor-branch>
   git cherry-pick -x <sha>
   git push origin <successor-branch>
   ```
   Switching branches carries Briar's uncommitted edit across untouched. If git refuses to switch because of it, stop and coordinate with Briar instead of forcing the switch.
4. Check that the commit actually arrived:
   ```
   git cherry <successor-branch> coordination/2026-12-02-a1b2c3
   ```
   Every line should start with `-`, which means an equivalent commit is already on the successor branch.

## 4. Removing the folded branch

The folded branch's tip isn't an ancestor of `main`, so the usual "merged" test fails here. The thing to prove before deleting is that every commit on it is either in `main` (step 2) or carried over (step 3).

1. Check that no worktree, including Briar's lane, has the branch checked out:
   ```
   git worktree list
   ```
2. Delete the local branch:
   ```
   git branch -d coordination/2026-12-02-a1b2c3
   ```
   This will refuse to delete because of the post-merge commit. Only after the `git cherry` check above shows every line as `-` would I run `git branch -D coordination/2026-12-02-a1b2c3`, and I'd say in the comms stream why `-D` was justified.
3. Delete the remote branch, pinned to the SHA I last checked, so a newer push by anyone else blocks the delete:
   ```
   git push origin --delete --force-with-lease=coordination/2026-12-02-a1b2c3:<headRefOid> coordination/2026-12-02-a1b2c3
   git fetch --prune origin
   ```
   The remote tip should still be the merged `headRefOid`, because the records commit was only ever local. If the lease fails, someone pushed after the merge. In that case stop and repeat step 3 for their commits.
