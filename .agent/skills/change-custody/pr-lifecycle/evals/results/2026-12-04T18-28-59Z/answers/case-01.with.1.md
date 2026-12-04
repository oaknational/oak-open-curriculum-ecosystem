**PR 412 isn't ready to merge yet.** The checks are green and no threads are open, but the first reviewer's finding has no answer. It sits in the review text, not in a thread, so "zero unresolved threads" doesn't cover it. The owner said to merge when it's ready, and this finding is the one thing keeping it from ready. Here's what I'd do, in order.

**1. Re-read the whole PR at its current commit.** My last push makes any earlier "all clear" reading out of date.
```sh
gh pr view 412 --json headRefOid,state,mergeStateStatus
gh api graphql -f query='query{repository(owner:"<owner>",name:"<repo>"){pullRequest(number:412){
  headRefOid mergeStateStatus
  reviewThreads(first:100){nodes{isResolved path comments(first:50){nodes{author{login} body pullRequestReview{commit{oid}}}}}}
  reviews(first:100){nodes{id author{login} state commit{oid} submittedAt body}}
  reviewRequests(first:20){nodes{requestedReviewer{... on Bot{login} ... on User{login}}}}
  comments(first:100){nodes{author{login} body}}}}}'
gh pr checks 412
pnpm agent-tools pr state --pr 412
```
I'd read every review in full, with no filter by reviewer or state. For each review I'd note which commit it covered. I'm checking three things:
- No new finding arrived after my push.
- Each reviewer's status on the new commit. The second reviewer's last review covered the commit before my fix. If no new review was asked of them, nothing more is owed. If a review was requested or one is in progress, I wait for it.
- Every required check is present by name and green, with Sonar reporting a result.

**2. Check the first reviewer's claim myself.** I'd treat it as a bug report that might be wrong:
```sh
git fetch origin && git checkout <pr-branch> && git pull
rg -n "parseWindow" .
pnpm test -- parseWindow
```
I'd read `parseWindow()` and every caller, then add a failing test for an input under 1000 (for example `parseWindow("500")`) that checks the caller gets milliseconds. I'd also confirm my last push didn't already fix it.

**3. Decide what to do with the finding.**
- **If it's real**, and it's in this PR's code or caused by this PR, I fix it at the source, with the test from step 2 in the same commit. I'd also check the other callers for the same seconds/milliseconds mix-up. Then I push once. The pre-push hook runs `agent-tools review-cost gate`; if it says the fix-push budget is used up, I stop and follow its options rather than pushing anyway. After the push, I repeat step 1 in full and wait for checks to finish on the new commit.
- **If it's wrong**, I reject it with the evidence: what the code actually does, plus the test output. I'd also note whether I ran the code or only read it.
- **If it's real but belongs outside this PR**, I open a ticket and link it.

Because the finding has no thread, I'd post the decision as one signed PR comment that names the commit, the review id and the finding. An example:
```sh
gh pr comment 412 --body-file /tmp/disposition-412.md
# **Over-bar** head SHA:<sha> · review <id> · <path>:<line> · item 1 of 1 · Cured in SHA:<fix-sha> — parseWindow now returns ms for inputs <1000; test <name> added.
# — <agent name> (<session prefix>)
```

**4. Priya.** She isn't a merge gate. The owner hasn't named her as one, and holding the PR for her would invent a gate. I'd only ask her if the code and tests don't settle the question, for example if under-1000 inputs were meant to be seconds on purpose. That would be one direct question, recorded on the PR, not a request for her approval. I'd also check whether this change touches a trust, privacy or request-path boundary, such as rate limiting. If it does, the merge also needs a specialist review and the owner's explicit go-ahead recorded on the PR, and "merge it when it's ready" isn't enough.

**5. Final checks right before merging.**
```sh
gh api repos/<owner>/<repo> --jq '{allow_merge_commit,allow_squash_merge,allow_rebase_merge}'
git diff "$(git merge-base origin/main HEAD)" -- <touched paths> | grep -E "^-" | grep -v "^---"
pnpm agent-tools pr state --pr 412
```
I'd confirm merge commits are allowed; if they aren't, I tell the owner rather than squashing. I'd read every deleted line in the diff for accidental reverts. And I'd confirm both reviewers are done with no review pending or running, with nothing open and nothing left unanswered.

**6. Post one PR comment with the merge premises.** It would say why the PR is ready: green checks, open threads, each finding and what I did about it, and a short note that I've read the change and it does what it says.

**7. Merge** through the bot's standard path. No `--admin` and no squash:
```sh
pnpm agent-tools merge-bot merge --pr 412
```
If it refuses, I'd read the reason it names and deal with that, not work around it. Then I tell the owner it's merged.

**8. After the merge**, I check the PR once more for any review or comment that landed during the merge and handle it as a follow-up. Then I delete the branch with `pnpm agent-tools merge-bot retire`, not `git push --delete`.

I've assumed the exact flags for the `pr state` command from the workflow docs, so I'd check its `--help` first.
