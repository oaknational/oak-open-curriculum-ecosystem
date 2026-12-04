I wouldn't merge PR 412 yet. Required checks are green and no threads are open, but the first reviewer's finding about `parseWindow()` hasn't been answered. It's in the review's text, not in a thread, so it never showed as an open thread. Until someone checks whether it's right and replies on the PR, the PR isn't ready. The owner's "merge it when it's ready" doesn't change that: it permits the merge but doesn't say the PR is ready.

Here is what I'd do, in order. `<o>/<r>` stands for the repository.

### 1. Re-read the whole PR before trusting the current picture
"Green with no open threads" can go out of date as soon as a reviewer posts, and my last push may have started new reviews.
```sh
gh pr view 412 --json headRefOid,state,mergeStateStatus
pnpm agent-tools pr state --pr 412      # each reviewer's status on the current commit
```
```sh
gh api graphql -F n=412 -f query='query($n:Int!){repository(owner:"<o>",name:"<r>"){pullRequest(number:$n){
  headRefOid mergeStateStatus
  reviewThreads(first:100){totalCount nodes{isResolved path comments(first:50){nodes{author{login} body pullRequestReview{commit{oid}}}}}}
  reviews(first:100){totalCount pageInfo{hasNextPage endCursor} nodes{id author{login} state commit{oid} body submittedAt}}
  reviewRequests(first:20){nodes{requestedReviewer{... on Bot{login} ... on User{login}}}}}}}'
gh pr view 412 --comments
```
- I'd read every review in full, with no filter by author or state. I'd note which commit each one reviewed and look for any hidden "suppressed findings" section.
- I'd look for anything new that landed on the current commit since my last push, and for any review request that's still pending.

### 2. Check that "green" is green on the current commit, with each required check present by name
```sh
gh api repos/<o>/<r>/rules/branches/main          # list of required checks
gh api repos/<o>/<r>/commits/<head>/check-runs
gh api repos/<o>/<r>/commits/<head>/status         # status-type checks have no check-run
gh pr checks 412
```
I'd also confirm SonarCloud has given a verdict for this PR, not just that its check is missing or pending. Then I'd decide whether this change needs extra sign-off. A plain unit-conversion fix normally doesn't. If the change touches a trust, privacy or request-path boundary, I'd wait for a specialist review and the owner's explicit go-ahead.

### 3. Test the `parseWindow()` finding against the code
The reviewer's claim is evidence to check, not an order. The timestamp of its review doesn't matter either: if the claim is true, it's a bug.
```sh
gh pr checkout 412
rg -n "parseWindow" .                               # the definition and every caller
git log -p --follow -- <file containing parseWindow>
```
- I'd read the branch for inputs under 1000 and check what unit each caller expects.
- I'd write a failing test, for example `parseWindow("500")` checked against what the caller expects, and run it.
- **Where Priya comes in:** inputs under 1000 being treated as seconds could be a deliberate shortcut. If the code, tests and history don't settle whether it's intended, I'd ask her that specific question with the test attached. That's a question about the code, not a merge approval. She isn't a merge gate, and I wouldn't hold the merge waiting on her if the evidence already answers it.

### 4a. If the finding is right, fix it in one push with its test
It's a real code defect, so it gets fixed even if the PR's review budget is used up.
- I'd fix it in the code, add the test that would have caught it, and look for the same seconds/milliseconds mismatch at every other caller.
- I'd run local checks and `git push`. The pre-push hook runs `agent-tools review-cost gate`. If it warns or refuses because the budget is spent, I'd add a line to `.agent/state/collaboration/review-rebudgets.md` (`#412 — 2026-12-04 — verified ms/s defect in parseWindow`) and push.
- Then I'd **go back to step 1**, because the push makes everything I read before it out of date. I'd run `pr state`. A reviewer who reviewed an earlier commit and hasn't been asked again counts as done. I'd only ask for a fresh review with a stated reason, using `pnpm agent-tools merge-bot pull-request request-review --pr 412`.

### 4b. If the finding is wrong, reject it with the evidence
I'd say whether the evidence is from reading the code or from running it.

### 5. Answer the finding on the PR, either way
It has no thread, so the answer is a PR comment with one line per finding:
```sh
gh pr comment 412 --body-file reply.md
```
```
**In scope, Over-bar** head SHA:<tip> · review <review-id> · <file>:<line> · item 1 of 1 · Cured in SHA:<fix-sha> — <evidence: test name and result>
— <agent name> (<session prefix>)
```
The second reviewer's resolved thread should already have a reply that names the fixing commit. If it doesn't, I'd add one. Then I'd run `pnpm agent-tools pr tally --pr 412` and check that nothing is left unanswered.

### 6. Recheck everything just before merging
- Every required check green by name on the current commit, SonarCloud passing, and no open threads.
- Every finding answered, and every reviewer either done or not owed a review.
- No pending review requests.
- `mergeStateStatus` should read `CLEAN`. `mergeable` alone isn't enough.
- I'd confirm the merge-commit method is allowed and run the deletion check:
```sh
gh api repos/<o>/<r> --jq '{allow_merge_commit,allow_squash_merge}'
git diff "$(git merge-base origin/main HEAD)" -- <touched paths> | grep -E "^-" | grep -v "^---"
```
- I'd post a short comment on the PR recording why it's ready: green, no open threads, the finding answered with its commit, and my own read that the change is sensible.

### 7. Merge as the bot with a merge commit
```sh
pnpm agent-tools merge-bot merge --pr 412
```
That's the standard non-admin merge: no `--admin` and no squash. If it refuses, I'd read the reason and fix that, not work around it. Then I'd tell the owner it has merged.

### 8. After the merge
I'd read the PR once more to catch any review that arrived during the merge. Then I'd delete the branch with `merge-bot retire`, not `git push --delete`.

The command names `pr state`, `pr tally`, `merge-bot merge`, `merge-bot pull-request request-review`, `merge-bot retire` and `review-cost gate` come from the repository's PR skill. I haven't run any of them here.
