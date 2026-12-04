PR 430 is merged, but one reviewer was still running when it merged. Its findings can still land on the merged code, so the post-merge harvest comes before any branch cleanup. In order:

**1. Confirm the merge and check that nothing was left behind**
```sh
gh pr view 430 --json state,mergedAt,mergeCommit,headRefOid
git fetch origin
git merge-base --is-ancestor <headRefOid> origin/main && echo landed
git -C <worktree-path> status --porcelain        # must be empty
git log origin/main..fix/retry-backoff --oneline # must be empty
```
If either of the last two prints anything, that work is not on `main`. It moves to a new branch by cherry-pick. It never goes on `fix/retry-backoff`, and nothing gets deleted yet.

**2. Announce the merge**
I post the merge on the coordination stream, say I own PR 430's post-merge harvest, and notify you as the owner. I skip this only if the merge bot already did both.

**3. Find out whether the unfinished review was requested**
```sh
pnpm agent-tools pr state 430
gh api graphql -f query='query{repository(owner:"<o>",name:"<r>"){pullRequest(number:430){
  reviewRequests(first:20){nodes{requestedReviewer{... on Bot{login} ... on User{login}}}}
  timelineItems(last:50,itemTypes:[REVIEW_REQUESTED_EVENT,ISSUE_COMMENT]){nodes{__typename}}}}}'
```
- **Requested** (a pending request, or an `@codex review` comment on that tip): the merge went through while that reviewer still owed a review. That's a gate failure, and preventing a repeat comes first. I log it in the frictions register and work out why `merge-bot merge` didn't refuse.
- **Not requested** (for example, Codex reviewing a push on its own): the gate doesn't wait for those. Whatever it reports is a post-merge finding, fixed in a new change.

**4. Wait for the review to land, then collect all feedback once**
I wait without tight polling: a 60-second change-only watch, or simply waiting. The trigger is that no reviewer still has a request open and no review run is still going. Then I read everything in full:
```sh
# Review threads (page past 100), with each first comment's review commit oid
gh api graphql --paginate -f query='... reviewThreads(first:100){nodes{isResolved path
  comments(first:50){nodes{body pullRequestReview{commit{oid}}}}} pageInfo{...}}'
# Every review, unfiltered, full bodies including any suppressed low-confidence block
gh api --paginate repos/<o>/<r>/pulls/430/reviews
gh api --paginate repos/<o>/<r>/issues/430/comments
# Checks and statuses on the merge commit now on main, plus the Sonar verdict
gh api repos/<o>/<r>/commits/<mergeSha>/check-runs
gh api repos/<o>/<r>/commits/<mergeSha>/status
```

**5. Sort each finding into one of three outcomes**
- **Wrong:** reject it with the reasoning I checked.
- **Correct, relevant and proportionate:** fix it on a new branch off `origin/main`, opened as its own PR after the work-in-progress limit check and slot reservation. Fixes never go on `fix/retry-backoff`, because a push there succeeds but never reaches `main`.
- **Anything else:** open a ticket.

I reply on each PR 430 thread with a signed disposition (the over/below-bar marker, then the fix commit, the destination, or the rejection) and resolve it. Any follow-up pointer also goes into a tracked home such as a plan or thread record.

**6. Delete the remote branch as the bot**
```sh
pnpm agent-tools merge-bot retire --help   # confirm the exact flags first
pnpm agent-tools merge-bot retire <branch fix/retry-backoff>
git ls-remote origin refs/heads/fix/retry-backoff   # read-back: must be empty
```
This deletes the branch only after proving it is contained in `main`. I don't use `git push --delete`, because that runs under the checkout owner's sign-in and proves nothing.

**7. Remove the local worktree and branch**
Worktree cleanup counts as destructive and needs your approval, so I'd ask you first. Once you approve:
```sh
git worktree remove <worktree-path>   # no --force
git branch -d fix/retry-backoff       # lowercase -d refuses if the branch isn't merged
```

**8. Close out**
I update the continuity records, close the lane's claims, and report the open-PR count. If step 5 produced a follow-up PR, it counts as open.
