Here's what I'd do, in order. It follows the repo's PR lifecycle skill (phases 7 and 8 plus the review-round state machine). One gap: the skill names `merge-bot retire` but doesn't spell out its flags, so I'd run `--help` before using it.

**1. Tell the owner and post the merge announcement, if neither has happened yet.** The merge bot merging does not count as telling the owner. The announcement goes to the coordination stream and names me as the owner of PR 430's after-merge review check, so late findings have someone responsible for them.

**2. Confirm the merge and that the branch is fully in `main`:**
```sh
gh pr view 430 --json state,mergedAt,mergeCommit,headRefOid,baseRefName
git fetch origin --prune
git merge-base --is-ancestor origin/fix/retry-backoff origin/main && echo ancestor
```

**3. Delete the remote branch as the bot, with read-back.** This doesn't depend on reviews: anything found later goes on a new branch, never this one. Rules for the delete:
- Use `merge-bot retire` because the branch tip is proven to be in `main`, so no owner approval is needed.
- Never use `git push --delete`. It would run under my own sign-in, not the bot's, and proves nothing about the branch.
```sh
pnpm agent-tools merge-bot retire --help          # confirm flags first
pnpm agent-tools merge-bot retire --pr 430        # or --branch fix/retry-backoff, per help
git ls-remote --heads origin fix/retry-backoff    # read-back: must be empty
```
If the ancestor check in step 2 fails, I stop and ask the owner instead.

**4. Wait for the second reviewer.** I won't re-request it. I'd read the review state through the tool, at its own polling pace, not a tight `gh` loop:
```sh
pnpm agent-tools pr state 430
```
The read is final once no reviewer has a pending request and no live review run is visible. If the run surface can't be read, I name that in the result instead of waiting forever. If the owner says it's settled, that ends the wait.

**5. One full feedback read, unfiltered.** All of these:
- **Review threads** via GraphQL `pullRequest(number:430){ reviewThreads(first:100){ isResolved path comments{ body pullRequestReview{ commit{ oid } } } } }`, paginated if needed.
- **Every review body**, with no filter on login, state or commit, keeping each review's full `commit.oid`. This includes Copilot's "suppressed low-confidence findings" block.
- **Issue comments.**
- **Checks** on the merged head and on the merge commit on `main`: `gh pr checks 430`, plus `gh api repos/{owner}/{repo}/commits/<merge-sha>/check-runs` and `.../status`.
- **Sonar status** for PR 430.
- **Comments on the linked ticket**, if there is one.

**6. Sort the findings on content, not timing.**
- **Nothing real:** I write the result on the PR and stop there.
- **Real finding:**
  1. Reply on the thread with the evidence, after checking the reply myself, and point to the follow-up.
  2. Put the fix on a new branch from `origin/main`, with its own PR. Nothing gets pushed to `fix/retry-backoff`.
  3. That PR counts toward the open-PR limit. I post the slot reservation, count open PRs with `gh pr list --repo <owner>/<repo> --state open --limit 1000 --author <login>` for each of my logins, and only open it if a slot is free. Otherwise I commit the fix locally and wait.

**7. Clean up locally.**
```sh
git -C <worktree> status --porcelain   # must be empty; if not, look before touching anything
git worktree remove <path-to-fix-retry-backoff-worktree>
git branch -d fix/retry-backoff         # -d, not -D: refuses if not merged
```

**8. Close out.** Update the continuity notes and close my claim on the work. If a follow-up was named, I record it somewhere tracked: the plan node's table or the thread record the next session reads. Last, I report the open-PR count.
