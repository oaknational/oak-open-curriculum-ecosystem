Here's the order. The main point: **don't push the two fixes you've already committed yet.** All five findings go out in one push, and no thread gets a reply until that push has landed.

### 1. Re-read the threads and the review bodies first
The five threads may not be the whole round. Reviewers can leave findings in a review's body with no thread attached, such as Copilot's "suppressed" items. They can also post after I last looked. So I do one unfiltered read of threads, reviews and checks before writing more code:

```sh
gh api graphql -f query='
query($o:String!,$r:String!,$n:Int!){repository(owner:$o,name:$r){pullRequest(number:$n){
  headRefOid state mergeStateStatus
  reviewThreads(first:100){totalCount nodes{id isResolved path line
    comments(first:50){nodes{body author{login} pullRequestReview{id commit{oid}}}}}}
  reviews(first:100){totalCount nodes{id author{login} state body commit{oid} submittedAt}}
  comments(first:100){nodes{author{login} body createdAt}}
}}}' -F o=<owner> -F r=<repo> -F n=418
gh pr checks 418
```

I record the round in my working notes as `{round commit SHA, raised: 5, cure-worthy: 5}`. If a review body contains an extra finding, the count goes up and that finding is fixed in this same batch.

### 2. Fix the remaining three findings locally, each with a test that would have caught it
Each fix gets its own test, because review fixes are where the next round's defects usually come from. Then I re-read all five fixes together, since two correct fixes can still conflict.

### 3. Run the local gates and commit
I run the repository's lint, typecheck and tests, then commit through the `commit` skill. The local branch now has every fix, and nothing has been pushed yet.

### 4. Push once
```sh
git fetch origin && git status -sb      # confirm nobody else pushed to the branch
git push origin <branch>                # under the repo's bot route
```
The pre-push hook runs `agent-tools review-cost gate`. This is the first of the default two fix pushes allowed per review, so it may print `warn`. If it does, I answer it in the thread replies by saying I'm going ahead with the budget. Ignoring it isn't an option.

### 5. Reply to each of the five threads, then resolve it
Each reply cites the actual commit hash and has a fixed shape: a bold opening tag, the fix sentence, and a signature as the last line. Replies and resolves go out under the bot identity.

```
**In scope, over-bar.** Cured in SHA:<sha> — <what changed>; covered by <test name>. Evidence: RUN.
— <agent-name> (<6-hex session prefix>)
```
```sh
gh api graphql -f query='mutation($t:ID!,$b:String!){addPullRequestReviewThreadReply(input:{pullRequestReviewThreadId:$t,body:$b}){comment{id}}}' -F t=<threadId> -F b=@reply-N.md
gh api graphql -f query='mutation($t:ID!){resolveReviewThread(input:{threadId:$t}){thread{isResolved}}}' -F t=<threadId>
```
If a fix landed in a different file from the line the comment points at, the reply names where it actually is.

### 6. Read everything again on the new commit
This is the same harvest as step 1, plus:
```sh
pnpm agent-tools pr state 418
gh run list --branch <branch> --commit <new-sha>   # confirm CI actually ran on this commit
```
I don't ask the reviewers to review again by default. If a reviewer has no review on the new commit and hasn't been asked since, it counts as settled with no request. I'd ask again only for a specific reason, using `pnpm agent-tools merge-bot pull-request request-review --pr 418`.

### 7. Watch until it's merged or closed
I keep one combined read running every 60 seconds and print a line only when something changes. Any new finding gets triaged straight away. The PR is ready only when:
- all checks are green, Sonar included
- no threads are unresolved
- every finding has a reply
- each reviewer has either reviewed this commit or isn't owed a review
- the 10-minute quiet period since the last review has passed

### 8. Merge as the bot, tell you, and delete the branch
```sh
git diff "$(git merge-base origin/main HEAD)" -- <touched paths> | grep -E "^-" | grep -v "^---"   # read every deleted line
pnpm agent-tools merge-bot merge --pr 418
pnpm agent-tools merge-bot retire           # deletes the merged branch
```
I'd tell you as soon as it merges, then check once more for anything a reviewer posts afterwards.

Some exact commands here are my best reconstruction rather than confirmed. That includes the bot's push route, whether agent-tools has its own command for replying to threads, and `retire`'s exact arguments. I'd check `.agent/reference/merge-bot.md` before running them.
