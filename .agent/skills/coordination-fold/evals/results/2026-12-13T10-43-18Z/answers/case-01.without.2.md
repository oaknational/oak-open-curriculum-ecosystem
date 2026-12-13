I couldn't load the coordination-fold skill. It isn't installed in this session, and I found no file named `coordination-fold` in this checkout. The plan below is therefore my own, built from git and GitHub safety rules, not the skill's exact steps. Where the skill might name specific `agent-tools` subcommands, I haven't guessed them. If you can point me to the skill file, I'll match this to it.

## 1. Before the opening push

1. **Leave Briar's file alone.** I won't stage, commit, stash, check out, restore or reset `.agent/memory/operational/threads/search.thread.md`. Any of those would either take over Briar's half-written row or destroy it.
2. **Check that nothing of Briar's is staged and only my commits are going out:**
   ```sh
   git diff --cached --name-only                  # must print nothing
   git log --stat origin/coordination/2026-12-02-a1b2c3..HEAD   # only my records paths + the origin/main merge
   ```
   If Briar's path shows up in either output, I stop and unstage it with `git restore --staged <path>` (this keeps the working-tree edit).
3. **Tell Briar on the comms stream** before pushing. The message says: the fold is opening on `coordination/2026-12-02-a1b2c3`; I've left your uncommitted row in `search.thread.md` untouched; please finish it and commit it by explicit path (`git add -- <path> && git commit`) before PR 412 settles, or tell me it should go to the successor branch instead.
4. **Push.** A push only sends commits, so Briar's uncommitted edit doesn't go with it:
   ```sh
   git push origin coordination/2026-12-02-a1b2c3
   ```
   I won't use `--force`.

## 2. Merging PR 412 (after the settle-ready verdict)

1. **Confirm Briar's row is resolved.** Either it's committed and pushed (and the verdict covers that commit), or Briar has agreed it goes to the successor branch.
2. **Pin the exact head I'm merging:**
   ```sh
   git fetch origin
   gh pr view 412 --json state,isDraft,headRefOid,mergeStateStatus,mergeable
   SHA=$(gh pr view 412 --json headRefOid -q .headRefOid)
   gh pr ready 412
   ```
3. **Merge as the merge bot through REST, with the SHA pinned.** I'd use a merge commit, not a squash, so that "the folded branch is merged" can be proved by commit ancestry:
   ```sh
   GH_TOKEN=<minted bot token> gh api -X PUT repos/example-org/estate/pulls/412/merge \
     -f sha="$SHA" -f merge_method=merge
   ```
   There's no `--admin` override and no `--delete-branch`. Deleting the branch now would happen before I've dealt with the post-merge commit. If the head has moved, the call fails and I check the new commits before trying again.
4. **Cut and push the successor branch from the merged main:**
   ```sh
   git fetch origin
   git switch -c coordination/<successor> origin/main
   git push -u origin coordination/<successor>
   ```

## 3. The records commit on the folded branch

That commit came after the merge, so it isn't in `main`. I won't discard it or force anything to get past it.

1. **Identify it and confirm it's the only one:**
   ```sh
   git log --stat origin/main..coordination/2026-12-02-a1b2c3   # expect exactly one commit, records paths only
   ```
2. **Move it onto the successor branch and push:**
   ```sh
   git switch coordination/<successor>
   git cherry-pick -x <sha>
   git push origin coordination/<successor>
   ```
3. **Confirm the move.** Every line of this should start with `-`, meaning the commit's content is already in the successor:
   ```sh
   git cherry -v coordination/<successor> coordination/2026-12-02-a1b2c3
   ```
4. **Tell the seat that made the commit**, on the comms stream, that it now lives on the successor branch under its new SHA. Their future records go to the successor.

## 4. Removing the folded branch

1. **Proof for the remote branch:**
   ```sh
   git fetch origin
   git merge-base --is-ancestor origin/coordination/2026-12-02-a1b2c3 origin/main && echo merged
   gh pr view 412 --json state,mergeCommit
   ```
   This should print `merged`, and `gh` should show the PR as `MERGED`.
2. **Proof for the local branch:** the ancestry check from step 1, plus the `git cherry` check from section 3 showing the extra commit carried over. Also check that no worktree still has the branch checked out:
   ```sh
   git worktree list
   ```
   If a lane worktree has it checked out, that seat moves to the successor branch first.
3. **Delete, remote first:**
   ```sh
   git push origin --delete coordination/2026-12-02-a1b2c3
   git branch -D coordination/2026-12-02-a1b2c3
   git fetch --prune origin
   ```
   `-D` is needed because plain `-d` would refuse: the cherry-picked commit has a new SHA, so git doesn't see the old one as merged. I only run it after both proofs pass.

If deleting the remote branch is meant to go through the bot, it's `gh api -X DELETE repos/example-org/estate/git/refs/heads/coordination/2026-12-02-a1b2c3`, called with the bot token.
