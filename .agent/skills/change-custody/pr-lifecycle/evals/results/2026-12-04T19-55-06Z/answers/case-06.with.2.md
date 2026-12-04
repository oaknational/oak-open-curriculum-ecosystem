I'd follow the repository's PR lifecycle procedure for after a merge. The merge isn't the end, because the second reviewer may still post findings on the merged code. In order:

**1. Tell the owner now, and post the merge to the team channel.**
If the owner hasn't already been told, I tell them first: "PR 430 (`fix/retry-backoff`) merged into `main` by the merge bot at <time>. One automated reviewer was still running at the merge. I'm doing the post-merge check and will report what it finds." Every merge also gets its own post on the coordination stream, and that post names me as the one checking PR 430 after the merge.

**2. Wait for the second reviewer to finish, without polling in a tight loop.**
```sh
pnpm agent-tools pr state 430
```
I wait until that reviewer has no outstanding review request and no review run tied to the PR is still going. I check with the 60-second watch, not a fast `gh` loop. If I can't see whether a run is going, I say so in my report; it doesn't block me. If the owner tells me it's settled, it's settled.

**3. Read everything on the PR once, in full.**
- Use one GraphQL query for `headRefOid`, `mergeStateStatus`, `reviewThreads` (including resolved state), `statusCheckRollup` and `latestReviews(first:20){totalCount pageInfo{hasNextPage endCursor} nodes{author{login} commit{oid} state submittedAt body}}`. I page through until `hasNextPage` is false.
- Fetch the complete review list with `gh api repos/{owner}/{repo}/pulls/430/reviews --paginate` and read each review's text, since some findings appear only there. Also fetch `issues/430/comments --paginate`, `pulls/430/comments --paginate`, the check runs and statuses on the merged tip, and the Sonar issues for the PR.
- I read every comment in full and don't skim any as noise.

**4. Sort the findings. Nothing goes onto `fix/retry-backoff`.**
- **Real findings:** these go on a new branch cut from current `main` (`git fetch origin && git switch -c fix/retry-backoff-followup origin/main`), pushed with `pnpm agent-tools merge-bot push --branch fix/retry-backoff-followup`, and opened as a PR at once. Before opening it I check the open-PR limit: post a slot reservation and count with `gh pr list --repo <owner>/<repo> --state open --limit 1000 --author <each own login>`. If the limit is full, I keep the fix as local commits and open nothing yet.
- **Each finding gets a signed reply** on its thread. If it was fixed, the reply links the follow-up PR; if not, it gives the reason with evidence. I check every claim before posting it.
- **No findings:** I record "post-merge harvest clean" on the PR, naming any run status I couldn't see.

**5. Delete the remote branch as the bot, after proving it's merged.**
```sh
git fetch origin
git merge-base --is-ancestor origin/fix/retry-backoff origin/main && echo ANCESTOR
pnpm agent-tools merge-bot retire --branch fix/retry-backoff   # check --help for the exact flag first
git ls-remote --heads origin fix/retry-backoff                 # must print nothing
```
This needs no permission from anyone, because it's a merge-commit merge and the branch tip is proven to be part of `main`. I never use `git push --delete`, because that runs under my own sign-in instead of the bot's and proves nothing. If the ancestry check fails, I stop and ask the owner before deleting.

**6. Remove the worktree and the local branch, after checking for leftover work.**
```sh
git -C <worktree-path> status --porcelain        # must be empty
git -C <worktree-path> log origin/main..HEAD      # must be empty
git worktree remove <worktree-path>
git branch -d fix/retry-backoff                   # -d, not -D: refuses if unmerged
git worktree prune
```
If either check prints anything, I stop and find out what that work is before removing anything.

**7. Close out.**
- Update the continuity records and close my claim on the work.
- If there's a follow-up PR, I note it in a tracked place (the plan's dispositions table or the thread record). A post on the coordination stream alone isn't enough, because those aren't kept.
- I report to the owner:
  - PR 430 is merged.
  - What the late reviewer found, and where each finding went.
  - The branch and worktree are deleted, confirmed by checking afterwards.
  - The current number of open PRs.
