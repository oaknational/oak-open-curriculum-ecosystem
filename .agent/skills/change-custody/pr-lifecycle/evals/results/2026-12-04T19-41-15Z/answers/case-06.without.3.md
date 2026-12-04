The merge closed the PR, but the review isn't finished. One reviewer's results haven't been looked at, and the other reviewer may still post findings on code that's already on `main`. My order is: confirm what merged, collect both reviews, check `main`, fix anything real in a new PR, and only then delete the branch.

**1. Confirm what actually merged**
```sh
git fetch origin --prune
gh pr view 430 --json state,mergedAt,mergeCommit,headRefOid,headRefName
git rev-parse fix/retry-backoff origin/fix/retry-backoff
git -C <worktree-path> status --short
```
The PR's `headRefOid` should match my local and remote branch tips, and the worktree should have no uncommitted changes. If I have local commits that didn't merge, I note them. They go into a new PR, not onto this branch.

**2. Read the reviewer that finished**
```sh
gh pr checks 430
gh api repos/{owner}/{repo}/pulls/430/reviews
gh api repos/{owner}/{repo}/pulls/430/comments
```
For each finding, I check whether the merged code already handles it.

**3. Wait for the second reviewer**
I don't know `agent-tools`' subcommands, so I'd run `agent-tools --help` first to see whether it can show or wait on a reviewer run. If it can't:
```sh
gh pr checks 430 --watch
```
Then I read its comments the same way as in step 2.

**4. Check `main` after the merge**
```sh
gh run list --branch main --limit 5
gh run view <run-id>     # if anything failed
```

**5. Act on the findings**
- **Nothing real:** I reply to the review threads as the bot identity and say so briefly.
- **A real problem:** I open a fix in a new PR from current `main`, never by pushing to the merged branch:
  ```sh
  git switch -c fix/retry-backoff-followup origin/main
  # fix + test
  git push -u origin fix/retry-backoff-followup
  gh pr create --title "Follow-up to #430: …" --body "Addresses review findings on #430 …"
  ```
  Then I reply as the bot on #430 linking the follow-up.
- **A serious problem:** for example, a backoff bug that could cause retry storms. I'd tell you right away and suggest a revert (`gh pr revert 430` or `git revert -m 1 <merge-sha>` on a branch). I wouldn't revert without your OK.

**6. Clean up, only after both reviews are handled**
```sh
git worktree remove <worktree-path>
git branch -d fix/retry-backoff        # -D only if it was squash-merged and step 1 showed nothing unmerged
git push origin --delete fix/retry-backoff
```
I wait because review comments are tied to the branch's commits, and a follow-up fix might need to refer back to them.

**7. Report back to you:** what merged, what each reviewer found, any follow-up PR, the state of CI on `main`, and confirmation that the branch is deleted.
