The main risk is the reviewer that was still running at merge time. Its findings may show up on a PR that's already closed, and nobody will see them unless I check. So I'll finish that review loop before cleaning anything up.

**1. Confirm the merge landed and record the merge commit**
```sh
gh pr view 430 --json state,mergedAt,mergeCommit,headRefOid
git fetch origin
git log origin/main --oneline -5
```
I'll note the PR's head SHA. I need it in step 2 to tie the second reviewer's run to the exact code that merged.

**2. Find out how `agent-tools` exposes reviewer status**
I don't know its exact subcommands, and I won't guess them for something that posts or changes things:
```sh
agent-tools --help
agent-tools <review-subcommand> --help
```
Then I'll check the status of both reviewers for PR 430 at that head SHA. If `agent-tools` can't show it, I'll use GitHub directly:
```sh
gh pr checks 430
gh api repos/{owner}/{repo}/commits/<head-sha>/check-runs
gh api repos/{owner}/{repo}/pulls/430/reviews
gh api repos/{owner}/{repo}/pulls/430/comments
```

**3. Wait for the second reviewer to finish**
I'll poll the step 2 command until it reaches a terminal state. If it was cancelled when the PR merged instead of finishing, I'll re-run it against the merge commit on `main` with `agent-tools`, if the help output shows a way to do that.

**4. Look at both reviewers' findings against what's on `main` now**
- **Nothing real:** I'll leave a short note on PR 430, posted as the bot identity, saying the post-merge review is clean.
- **A real problem:** I'll open a follow-up branch from the current `main`, not from `fix/retry-backoff`:
  ```sh
  git switch -c fix/retry-backoff-followup origin/main
  # fix, test
  git push -u origin fix/retry-backoff-followup
  gh pr create --title "Follow-up to #430: …" --body "Addresses post-merge review finding: <link>"
  ```
  Then I'll reply on PR 430 with a link to the follow-up. If the problem is serious, for example retries hammering a dependency in production, I'll tell you right away and suggest reverting (`gh pr` / `git revert -m 1 <merge-sha>` in a new PR). I won't revert `main` myself without your go-ahead.

**5. Clean up the branch, only after step 4 is settled**
```sh
git worktree list
git worktree remove <path-to-fix-retry-backoff-worktree>   # after checking it has no uncommitted work
git branch -d fix/retry-backoff                            # -d, not -D: refuses if not merged
git push origin --delete fix/retry-backoff
```
I wait until now because deleting the head branch can break or orphan a review that's still running. I'll first check `git status` in the worktree so I don't throw away uncommitted work.

**6. Report back to you**
I'll tell you the merge SHA, what each reviewer found, whether a follow-up PR was opened (with its link), and that the branch and worktree are removed.

I won't force-push, rewrite `main`, or revert anything without asking you first.
