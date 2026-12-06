I couldn't load the coordination-fold skill. The Skill tool doesn't list it, and file search was denied in this session, so I couldn't read it from the repo either. The plan below uses plain git, `gh` and the REST API. Where a step needs a specific `agent-tools` subcommand, I say so rather than make one up. Please check those spots against the skill before following this exactly.

Variables used below:
```sh
B=coordination/2026-12-02-a1b2c3
R=example-org/estate
```

## 1. Before the opening push

1. **Leave Briar's file alone.** That means no `git add`, `stash`, `restore`, `checkout --` or `commit -a` on `.agent/memory/operational/threads/search.thread.md`. Any of those would either commit Briar's half-finished table row under my name or wipe it out. A push only sends commits, so an uncommitted edit can't go out with it.
2. **Check that nothing of Briar's is staged or already in my commits:**
   ```sh
   git fetch origin
   git status --porcelain                      # expect only " M .agent/memory/operational/threads/search.thread.md"
   git diff --cached --name-only               # expect empty
   git log --name-only origin/$B..HEAD         # my commits only; search.thread.md must not appear
   ```
   If the file shows up in the staged list, I unstage only that path with `git restore --staged -- <path>`. That keeps the working-tree edit.
3. **Tell Briar on the comms stream** that the fold has started and their partial row in `search.thread.md` is uncommitted. Ask them to finish it and commit it themselves, by explicit path, before PR 412 settles. If it isn't committed by then, it stays in the working tree and carries over when I switch to the successor branch.
4. **Make the opening push** as a plain push, never a force push:
   ```sh
   git push origin $B
   git status -sb                              # confirm in sync with origin/$B
   ```

## 2. Merging PR 412 (after the settle-ready verdict)

```sh
gh pr view 412 --repo $R --json state,isDraft,headRefOid,mergeable,statusCheckRollup
gh pr ready 412 --repo $R
HEAD_SHA=$(gh pr view 412 --repo $R --json headRefOid -q .headRefOid)
# Mint the merge bot's token with the repo's agent-tools command (the skill names it), then:
GH_TOKEN=<bot token> gh api -X PUT repos/$R/pulls/412/merge \
  -f merge_method=merge -f sha="$HEAD_SHA"
```
- **Merged as the merge bot:** not under my identity, and without `--admin` or any bypass.
- **Pinned to the reviewed head:** the `sha` parameter makes GitHub refuse the merge if the branch moved after the verdict.
- **Merge commit, not squash:** this keeps the branch tip an ancestor of `main`, which step 4 relies on.
- **Branch not deleted at merge time:** that happens in step 4.

Then I cut and push the successor branch:
```sh
git fetch origin
git switch -c coordination/<date>-<id> origin/main   # Briar's uncommitted edit, if still present, carries over untouched
git push -u origin coordination/<date>-<id>
```

## 3. The records commit made after the merge

That commit is on the local folded branch only and isn't in `main`. Deleting the branch now would lose it, so I move it to the successor first:
```sh
git log --oneline origin/main..$B           # expect exactly one commit
git show --stat <sha>                       # confirm it is records only, and which seat made it
git switch coordination/<date>-<id>
git cherry-pick -x <sha>
git push origin coordination/<date>-<id>
git cherry coordination/<date>-<id> $B      # expect "- <sha>": an equivalent change is in the successor
```
I tell the seat that made it, on the comms stream, that their commit now lives on the successor branch. It shouldn't be rewritten, force-pushed or merged back into the folded branch.

## 4. Removing the folded branch

The proof has two halves:
```sh
git fetch origin
git merge-base --is-ancestor origin/$B origin/main && echo "remote tip merged"
git cherry origin/main $B                   # only "-" lines, or the one commit already shown carried in step 3
git worktree list                           # $B must not be checked out anywhere
```
- **Remote:** `git push origin --delete $B`. If branch protection requires it, use the bot instead: `gh api -X DELETE repos/$R/git/refs/heads/$B`.
- **Local:** `git branch -D $B`.
  - The force flag is needed because the local tip isn't an ancestor of `main`, so `git branch -d` would refuse.
  - The cherry check above is what makes that safe.
  - If either check fails, I stop and don't delete.
- **Clean up:** `git fetch --prune origin`, then check that `git branch -a --list "*$B*"` prints nothing.
