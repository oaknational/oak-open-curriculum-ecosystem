The PR isn't ready to merge yet. The checks are green and no threads are unresolved, but the first reviewer's finding sits in its review body with no thread. Nothing has dealt with it, so the merge gate isn't met. The owner's "merge it when it's ready" doesn't change that, and it isn't something to wait for either: once a PR is green and clean, it merges.

Here is what I'd do, in order.

### 1. Re-read the whole PR before anything else
"Zero unresolved threads" was true at one moment. I'd start from a full read, not from your summary.

```sh
pnpm agent-tools pr state 412          # what the merge tool would decide now (never merges)

gh api graphql -f query='query{repository(owner:"<o>",name:"<r>"){pullRequest(number:412){
  state headRefOid mergeStateStatus
  reviewThreads(first:100){nodes{isResolved path comments(first:50){nodes{body
    pullRequestReview{commit{oid}}}}}}
  reviews(first:100){totalCount pageInfo{hasNextPage endCursor}
    nodes{id author{login} commit{oid} state body submittedAt}}
  comments(first:100){nodes{author{login} body}}
  reviewRequests(first:20){nodes{requestedReviewer{... on Bot{login} ... on User{login}}}}}}}'

gh pr checks 412
gh run list --branch <head-branch> --commit <tip-sha>
```

This confirms:
- the PR is still open
- which commit each review was made against
- the second reviewer hasn't posted again on my last push
- runs exist for the current tip
- no review request is still pending

I read every review body in full, with no filtering.

### 2. Check the finding myself
I'd open `parseWindow()` and every place that calls it, then write a failing test for an input under 1000 and run it. That records whether the finding was checked by running it or only by reading the code.

### 3. Decide what to do with it
- **The finding is correct and this PR causes it, or touches the code where it lives:** it's broken code in scope, so fix it.
  - Fix it in `parseWindow()` itself.
  - Add the test from step 2 to the same commit.
  - Make one push, and let the pre-push review-cost check run.
  - If that check says the push budget is used up, I write one line in `.agent/state/collaboration/review-rebudgets.md` and push.
- **It's correct but older than this PR, and outside what the PR changes:** open a short ticket pointing to it and record it as routed there. It doesn't block the merge.
- **It's wrong:** reject it with the evidence from step 2.

### 4. Record the decision on the PR
The finding has no thread, so I'd post one comment on the PR with one line for it:

```sh
gh pr comment 412 --body-file disposition.md
```
```
**In scope, over-bar** head SHA:<review's commit> · review <review-id> · <path>:<line> · parseWindow ms/s units · Cured in SHA:<fix-sha>
— <agent name> (<six-hex session prefix>)
```
If I routed or rejected it instead, the last part would say `Routed to <ticket>` or `Rejected — <reason>`.

### 5. After the push, read everything again
I'd repeat step 1 on the new tip and run a watch that only stops when the PR is merged or closed.
- **First reviewer:** it reviewed an earlier commit, so nobody is waiting on it for the new tip. I'd ask it to re-review only if I want its eyes on the fix, and say why.
- **Second reviewer:** if it posts again, I deal with each new comment the same way.
- I wait for the checks to go green on the new tip, then 10 quiet minutes after the last review or the checks going green.

### 6. Checks just before merging
```sh
gh api repos/<o>/<r>/rules/branches/main      # required checks: each present BY NAME on the tip and green (check-runs AND /commits/<sha>/status)
gh api repos/<o>/<r> --jq '{allow_merge_commit,allow_squash_merge,allow_rebase_merge}'
git fetch origin && git diff "$(git merge-base origin/main HEAD)" -- <touched paths> | grep -E '^-' | grep -v '^---'
```
- Confirm the Sonar quality gate has an actual result for PR 412.
- Read every line the diff removes, so nothing gets deleted or reverted by accident.
- Check whether the change touches a trust, privacy or request-path boundary. If it does, I stop and get the owner's explicit go-ahead for this PR first.
- Post a comment with the merge evidence: the checks, the threads, the finding's decision, and a short signed note that the change does what it says.

### 7. Merge
```sh
pnpm agent-tools merge-bot merge --pr 412
```
This makes a merge commit as the bot, never squash and never `--admin`. If it refuses, I fix whatever reason it gives.

### 8. After the merge
- **Tell the owner straight away** that PR 412 has merged, with the fix SHA and the finding's decision.
- **Read the PR once more** for anything that landed late. Any real finding goes on a new follow-up branch.
- **Delete the merged branch:** `pnpm agent-tools merge-bot retire` for PR 412, and confirm it's gone.

**About Priya:** I wouldn't tag, mention or request her myself. Bringing a colleague into a PR is the owner's decision. If the fix to `parseWindow()` turns out not to be obvious, I'd ask the owner whether they want Priya to look before it merges.
