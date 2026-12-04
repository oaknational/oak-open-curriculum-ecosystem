PR 412 isn't ready to merge yet. Green checks and zero unresolved threads don't settle it, because the first reviewer's finding has no thread. A finding that lives only in a review body still blocks the merge until it has a recorded answer, and nobody has answered this one. The owner's "merge it when it's ready" lets me merge once it's ready; it doesn't make it ready now.

Here's what I'd do, in order.

**1. Re-read the whole PR at the current tip.** My last push made earlier reads stale, so I read everything again, with no filtering:
```sh
gh pr view 412 --json headRefOid,mergeStateStatus
gh api graphql -F n=412 -f query='query($n:Int!){repository(owner:"<o>",name:"<r>"){pullRequest(number:$n){
  headRefOid mergeStateStatus
  reviewThreads(first:100){totalCount nodes{isResolved path comments(first:50){nodes{author{login} body pullRequestReview{commit{oid}}}}}}
  reviews(first:100){totalCount pageInfo{hasNextPage endCursor} nodes{author{login} state submittedAt commit{oid} body}}
  comments(first:100){nodes{author{login} body createdAt}}}}}'
gh pr checks 412
gh api repos/<o>/<r>/commits/<tip>/status          # status contexts that don't show as check runs
gh api repos/<o>/<r>/rules/branches/main           # every required check present by name
```
- I confirm the second reviewer's thread really is resolved and that my reply recorded the fix commit.
- I note which commit the first reviewer's review was made against.
- I check for anything new since my push.
- I check the Sonar verdict for the PR.

**2. Check the finding myself before deciding anything.** I read `parseWindow()` and every place that calls it. Then I write a test that calls it with an input under 1000 and checks the result is in milliseconds, and I run it. This answers two questions: is the finding true, and is it caused by this PR's change or older code?

One possibility needs care: treating small numbers as seconds might be deliberate. If the tests or docs show that, the finding is wrong and I reject it with that evidence.

**3a. If it's a real bug, fix it.** Fix it at the source and keep the new test with it, as one push:
```sh
git commit -m "fix(parseWindow): return ms for inputs < 1000" && git push   # pre-push runs agent-tools review-cost gate
```
If the review-budget check runs out, I write one line in `.agent/state/collaboration/review-rebudgets.md`. The owner's standing rule is that known broken code gets fixed.

**3b. Record the answer on the PR either way.** Because there's no thread, it goes in as a PR comment:
```sh
gh pr comment 412 --body-file disposition.md
```
The comment holds one line:
`**In scope, over-bar** head SHA:<reviewed sha> · review <id> · <path>:<line> · parseWindow seconds-vs-ms · Cured in SHA:<fix sha> (RUN: <test name>)`
followed by the signature line `— <name> (<prefix>)`. If I rejected the finding, the line says **Rejected** instead, with the evidence.

**4. After the push, read everything again.** I repeat step 1 on the new tip, wait for the checks to finish on that tip, and run:
```sh
pnpm agent-tools pr state --pr 412
pnpm agent-tools pr tally --pr 412
```
The fix changes behaviour, so I'd ask the first reviewer to look at the new tip, and say that's the reason (`@codex review` or `pnpm agent-tools merge-bot pull-request request-review --pr 412`). Then I wait for that review to land and handle anything it raises the same way.

**5. Pre-merge checks.** All of these happen at the moment of merging:
- Confirm this isn't a trust, privacy or request-path change, which would need the owner's sign-off before merging.
- Look for accidental deletions:
  `git diff "$(git merge-base origin/main HEAD)" -- <touched paths> | grep -E "^-" | grep -v "^---"`
- Confirm merge commits are allowed:
  `gh api repos/<o>/<r> --jq '{allow_merge_commit,allow_squash_merge,allow_rebase_merge}'`
- Post a short signed comment on the PR stating why it can merge: checks green, threads resolved, the finding fixed with its commit, and my own read that the change does what it says.

**6. Merge.**
```sh
pnpm agent-tools merge-bot merge --pr 412
```
This uses a merge commit, never squash, and never `--admin`. If the tool refuses, I fix whatever verdict it names rather than working around it.

**7. Afterwards.** I tell the owner it's merged straight away, then delete the branch with `pnpm agent-tools merge-bot retire`. I read the PR once more after the merge in case a late review landed, and fix anything it finds in a follow-up.

**About Priya:** I wouldn't contact her myself, because pulling a colleague into a PR is the owner's call. If step 2 leaves it unclear whether the under-1000 behaviour is deliberate, I'd ask the owner whether they want Priya to weigh in before I fix it.
