Nothing is broken yet. The merge outran the second reviewer, so before cleaning up I need to know what both reviewers said, and I need to make sure nothing is left on the branch that didn't merge. I don't know `agent-tools`' subcommands, so I'd check `agent-tools --help` before using it. Below I use plain `git`/`gh` where I'm sure of the syntax.

**1. Confirm what actually merged**
```sh
git fetch origin --prune
gh pr view 430 --json state,mergedAt,mergeCommit,headRefOid,baseRefName
git rev-parse origin/fix/retry-backoff
```
The remote branch tip must equal `headRefOid`. If it doesn't, commits were pushed after the merge and aren't on `main`. They'd need a new PR. Comparing tips works whether the bot squashed, rebased or merged.

**2. Read the first reviewer's findings**
```sh
gh pr view 430 --comments
gh api repos/{owner}/{repo}/pulls/430/comments
gh api repos/{owner}/{repo}/pulls/430/reviews
```
The bot may have merged with unresolved comments. I'd list any that were never addressed.

**3. Let the second reviewer finish, don't cancel it**
```sh
gh pr checks 430
gh run list --branch fix/retry-backoff --limit 5
gh run watch <run-id>        # if it runs as a workflow
```
Once it finishes, I'd read its output the same way as in step 2. Its findings apply to code that's now on `main`.

**4. Check `main` after the merge**
```sh
gh run list --branch main --limit 5
```

**5. Handle any real findings with a new PR, not the old branch**
Pushing to `fix/retry-backoff` now does nothing, because PR 430 is closed.
```sh
git switch -c fix/retry-backoff-followup origin/main
# fix, test, commit
git push -u origin fix/retry-backoff-followup
gh pr create --base main --title "Follow-up to #430: <finding>" --body "Addresses review findings on #430: ..."
```
If a finding is serious enough that `main` shouldn't keep the change (for example, a retry storm), I'd stop and ask you before opening a revert. Reverting is your call.

**6. Close the loop on PR 430**
Using the configured bot identity (through `agent-tools` if that's its job here, after checking `--help`), I'd reply to each finding with "fixed in #NNN" or a short reason why it isn't a problem.

**7. Clean up, only after steps 1–3 are clear**
```sh
git worktree list
git worktree remove <path-to-fix-retry-backoff-worktree>
git branch -d fix/retry-backoff     # after a squash, -d may refuse; use -D only once step 1 confirmed tips match
git push origin --delete fix/retry-backoff
```
I'd wait to delete the remote branch until the second reviewer is done, in case it still reads the branch.

**8. Report to you**
I'd tell you what got merged, what each reviewer found, which follow-up PR (if any) handles it, and that the branch and worktree are gone. If anything didn't check out in step 1, 3 or 4, I'd say so plainly rather than cleaning up.
