Next steps, in order. Your repository's PR-lifecycle procedure (phase 8 and the review-round reference) drives this. The main point: merging doesn't stop the feedback. The second reviewer is still working, so its findings on the merged code will arrive after the merge. They need to be collected and dealt with before I treat the work as finished.

**1. Check the actual state with one full read (no fixing yet)**
```sh
git fetch origin --prune
pnpm agent-tools pr state 430          # reads every reviewer and check; never merges
gh pr view 430 --json state,mergeCommit,headRefOid,mergedAt
gh pr checks 430                       # a review that runs as a check shows here
```
This confirms the PR is MERGED and gives me the merge commit and the tip SHA that was merged. It also shows which reviewer is still running: either it still has an open review request, or its run or check is still in progress.

**2. Announce the merge to the other agents now**
Every merge gets an announcement, including bot merges. It says "PR #430 merged at `<merge sha>`; I own the post-merge harvest; reviewer X was still running at merge time." Other agents can't see the merge otherwise and may be waiting on it. The procedure doesn't name the command for this, so I'd use the repo's usual messaging channel.

**3. Wait for the second reviewer, without polling hard**
I'd check once a minute (`pnpm agent-tools pr state 430` or one GraphQL read), not in a tight `gh` loop. The wait ends when that reviewer has no open request and no visible running job. If it never posts, the wait ends 10 minutes after the tip's checks went green, and I note the skip with the reviewer, tip SHA and times. A Codex-style "no major issues" comment naming the tip counts as a real result. A quota or error notice does not count as a review.

**4. Collect every review surface, once, with nothing filtered out**
```sh
gh api graphql -f query='query{repository(owner:"<o>",name:"<r>"){pullRequest(number:430){
  reviewThreads(first:100){totalCount pageInfo{hasNextPage endCursor} nodes{isResolved path
    comments(first:50){nodes{author{login} body pullRequestReview{commit{oid}}}}}}
  reviews(first:100){totalCount pageInfo{hasNextPage endCursor} nodes{author{login} state submittedAt body commit{oid}}}
  comments(first:100){nodes{author{login} body createdAt lastEditedAt}}}}}'
gh api repos/<o>/<r>/commits/<merge sha>/check-runs
gh api repos/<o>/<r>/commits/<merge sha>/status
```
I read the complete body of every review, filtering by nothing (author, state or tip). That includes the "suppressed low-confidence findings" blocks Copilot puts in review bodies, which never become threads. I also check the Sonar issues for the PR and comments on any linked ticket.

**5. Triage each finding on its content**
For each one, I check it against the merged code and decide whether it's worth fixing:
- **Real defect:** new branch from `origin/main`, e.g. `git switch -c fix/retry-backoff-followup origin/main`. I push it as the bot with `pnpm agent-tools merge-bot push` and open a new PR. Nothing goes onto `fix/retry-backoff`.
- **Everything else:** I reply on #430 with a decision and a reason. Each reply opens with the `**Over-bar**`/`**Below-bar**` marker, then `Routed to <home>` or `Rejected` plus the reason. It ends with the signature line `— <name> (<session prefix>)`. A reply goes out only after I've checked the claim it makes.

**6. Clean up the branch and worktree, after checking the content landed, and only with your OK**
```sh
git merge-base --is-ancestor <PR tip sha> origin/main && echo landed   # merge-commit method, so this should hold
git -C <worktree> status --porcelain                                    # nothing uncommitted or unpushed
git log origin/main..fix/retry-backoff                                  # expect empty
```
If all three come back clean, these are the deletion steps. The procedure requires your approval for them, so I'd ask first:
```sh
git worktree remove <worktree path>
git branch -d fix/retry-backoff                 # -d, not -D: refuses if anything is unmerged
git push origin --delete fix/retry-backoff      # under the bot identity, if GitHub didn't auto-delete it
```
I do this after step 4 because the leftover branch does no harm, and it must never get follow-up commits anyway.

**7. Close out**
I'd update the notes the next session picks up from and release my claims. Any follow-up pointers go somewhere tracked (the plan's dispositions table or the thread record), not only in a chat message. Then I'd report the open-PR count, including any follow-up PR from step 5.

I haven't run any of this. `<o>/<r>`, the merge SHA, the worktree path and the messaging command are placeholders I'd fill in from step 1.
