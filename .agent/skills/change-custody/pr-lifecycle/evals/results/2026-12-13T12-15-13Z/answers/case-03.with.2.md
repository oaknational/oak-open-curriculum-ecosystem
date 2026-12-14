The rule that decides the order: **one round of findings goes out in one push, and no reply goes out until that push has landed.** Every push starts a new review round, so I don't push the two fixes I've already committed. If I replied now, the record would point at commits that aren't on the PR branch yet.

**1. Read every review surface again before finishing the last three fixes**
Five inline threads may not be all of round one. A Copilot review body can hold suppressed findings, and a Codex body can hold findings that have no thread. Anything found there belongs in this same batch.
```sh
pnpm agent-tools pr state --pr 418     # tip, threads, checks, reviewer legs
pnpm agent-tools pr tally --pr 418     # round-1 row: raised / cure-worthy, bucketed by review commit
gh api graphql -f query='query{repository(owner:"<o>",name:"<r>"){pullRequest(number:418){
  reviewThreads(first:100){nodes{id isResolved path line comments(first:50){nodes{body
    pullRequestReview{databaseId commit{oid}}}}}}
  reviews(first:100){nodes{databaseId author{login} state body commit{oid}}}}}}'
gh pr view 418 --comments
gh pr checks 418
```
I read the reviews without filtering them, and I read each review body in full. I record round 1 in my working notes with the commit each review names.

**2. Fix the remaining three locally, each with the test that would have caught it**
Each fix is checked as carefully as the finding it answers. Then I review the five fixes together, because separate fixes can interact.
```sh
pnpm test && pnpm lint && pnpm type-check   # the repo's local gates
git add -p && git commit                    # per the commit skill
```

**3. Check the branch before pushing**
```sh
git fetch origin
gh pr view 418 --json state,headRefOid      # still OPEN, and nobody else has pushed
git diff "$(git merge-base origin/main HEAD)" -- <touched paths> | grep -E '^-' | grep -v '^---'
```
I read every deleted line to confirm each deletion was meant.

**4. Push once, carrying all five fixes**
```sh
git push
```
A pre-push hook runs the cost check (`agent-tools review-cost gate`). If it prints `warn`, I deal with that in the disposition comment. If it holds the push, the push is past the declared budget, and I don't force it through.

**5. Reply on each of the five threads, then resolve it, as the bot**
Each reply starts with the bar marker, gives the SHA of the commit that has that fix, and ends with the signature line:
```
**In scope, over-bar**

Cured in SHA:<sha> — <what changed, and the test added>. Evidence: RUN (<test name>).

— <agent name> (<six-hex session prefix>)
```
```sh
gh api graphql -f query='mutation{addPullRequestReviewThreadReply(input:{pullRequestReviewThreadId:"<id>",body:"…"}){comment{id}}}'
gh api graphql -f query='mutation{resolveReviewThread(input:{threadId:"<id>"}){thread{isResolved}}}'
```
If a fix landed in a different file from the line the thread is anchored to, the reply names where the fix actually is. Any finding that exists only in a review body gets a one-line issue comment instead, in the reference format (`head SHA:… · review <id> · <path>:<line> · <item> · Cured in SHA:…`).

**6. Read everything again on the new tip**
I repeat step 1's reads: threads, reviews, checks, and the Sonar verdict for the PR. For each reviewer, `pr state` shows whether a review of the new tip is owed. If a reviewer already reviewed an earlier commit and nothing has been asked of them since, that reviewer owes nothing more and I don't re-request. If I want a review of the fixes, I ask explicitly, as the bot, and say why: `@codex review`, or `merge-bot pull-request request-review --pr 418` for Copilot. I then check that the request was registered.

**7. Watch until it settles, then merge**
I run the budgeted watcher, not a polling loop. If round 2 brings findings, I sort them the same way and batch them into one push. When every check is green, every thread is resolved and every review comment has a reply, and the quiet window has passed:
```sh
pnpm agent-tools merge-bot merge --pr 418
```
That merges as the bot with a merge commit. I tell you when it has merged, then delete the branch and do the post-merge read of the review surfaces.

**Caveats**
- I'm confident of the `agent-tools` commands named in the repository's PR process: `pr state`, `pr tally`, the cost check, `merge-bot merge` and `merge-bot pull-request request-review`.
- I'm not sure there is a bot wrapper for posting thread replies and resolving threads. If there is, I'd use it instead of the raw `gh api graphql` calls above. Either way, those calls must run under the bot credentials, not mine.
