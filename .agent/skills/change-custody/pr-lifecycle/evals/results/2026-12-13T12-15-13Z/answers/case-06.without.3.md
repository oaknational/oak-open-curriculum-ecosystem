Nothing is running. This is the order I'd follow, with the commands for each step.

**1. Confirm what actually merged**
```sh
gh pr view 430 --json state,mergedAt,mergeCommit,headRefOid,mergedBy
git fetch origin --prune
git log --oneline -5 origin/main
```
I'd check that `headRefOid` matches the last commit I pushed to `fix/retry-backoff`. If I pushed after the bot started merging, some work may not have landed.

**2. Read the reviewer that finished before the merge**
```sh
gh pr view 430 --comments
gh api repos/{owner}/{repo}/pulls/430/reviews
gh api repos/{owner}/{repo}/pulls/430/comments
```
For each finding, I'd check whether it was dealt with before the merge or is still open.

**3. Wait for the second reviewer.** I'd leave the branch alone while it runs. Deleting the branch could cancel or orphan that review.
```sh
agent-tools --help        # find its real review/status subcommand; I won't guess at it
gh pr checks 430 --watch  # fallback if the reviewer reports as a check
```
Then I'd read its output the same way as in step 2.

**4. Triage what both reviewers found**
- **Nothing valid:** I'd reply on each comment explaining why, and move on.
- **Real issues:** I'd fix them on a new branch off the latest `main`. I would not push to `fix/retry-backoff`, because that PR is merged and new commits there go nowhere.
  ```sh
  git switch -c fix/retry-backoff-followup origin/main
  # fix, test
  git push -u origin fix/retry-backoff-followup
  gh pr create --base main --title "Follow-up to #430: <issue>" --body "Addresses review findings on #430: <links>"
  ```
- **Serious bug now on `main`** (for example, retries hammering a dependency): I'd tell you right away and suggest a revert PR (`git revert -m 1 <merge-sha>`). I'd wait for your go-ahead before opening it, since it affects everyone working on `main`.

**5. Close the loop on #430.** I'd reply to each review comment with a link to the follow-up PR or a short explanation. I'd post as the repository's configured bot identity through `agent-tools`, using whatever comment subcommand `--help` shows, not my personal `gh` login.

**6. Clean up, only after both reviewers are done and any follow-up branch exists**
```sh
git ls-remote --heads origin fix/retry-backoff   # the repo may have auto-deleted it
git push origin --delete fix/retry-backoff       # only if it still exists
git worktree list
git worktree remove <path-to-fix-retry-backoff-worktree>   # only once nothing is uncommitted
git branch -d fix/retry-backoff
```
If `-d` refuses because the PR was squash-merged, I'd first confirm nothing is lost with `git diff <branch-tip> <merge-commit> -- <changed files>`. Only then would I use `-D`.

**7. Report back to you:** the merge commit, what each reviewer found, which findings I fixed (with the follow-up PR link) or dismissed (and why), and confirmation that the branch and worktree are gone.
