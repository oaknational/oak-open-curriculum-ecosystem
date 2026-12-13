I'd push all five fixes together in one push. Replies go up only after that push lands, then I resolve the threads and merge through `merge-bot`. Two committed and three pending is a batch in progress, not two things ready to ship: each push starts a fresh review round, and a reply that cites a commit not yet on the remote puts a false claim on the PR.

**1. Re-read the whole PR before writing any more code.** Five inline threads may not be everything. Copilot's suppressed findings exist only in the review bodies, a new review may have landed since I last looked, and a check may be red.
```sh
git fetch origin && git status -sb          # my branch's tip matches origin, nobody else has pushed
gh api graphql -f query='query{repository(owner:"<owner>",name:"<repo>"){pullRequest(number:418){
  state headRefOid mergeStateStatus
  reviewThreads(first:100){nodes{id isResolved path line
    comments(first:50){nodes{body author{login} pullRequestReview{id commit{oid}}}}}}
  reviews(first:100){totalCount nodes{id author{login} state body commit{oid} submittedAt}}
  comments(first:100){nodes{author{login} body createdAt}}}}}'
gh pr checks 418
```
- Read every review body in full, with no filter on author or state.
- If a suppressed or body-only finding turns up, it joins this batch.
- Write down this round's tally: the commit it reviewed, the number of findings raised (5 or more), and how many I'm fixing.
- Check the settlement-push budget declared in the PR description.

**2. Fix the remaining three.** Each fix gets the test that would have caught it, and fixes the whole class of problem, not just the one line the reviewer flagged. Then run the local gates (typecheck, lint, tests) and commit. One commit per fix or one for all three both work; the point is that nothing gets pushed yet.

**3. Check the five fixes together before pushing.** Two fixes that are each correct can still clash, so I re-read all five as one change. Then I run the deletion check:
```sh
git diff "$(git merge-base origin/main HEAD)" -- <touched paths> | grep -E '^-' | grep -v '^---'
```
Every removed line it prints must be a deletion I meant to make.

**4. One push.**
```sh
git push
```
The pre-push hook runs `agent-tools review-cost gate`:
- If it prints `warn`, I answer it once in the disposition replies: stop, split, or rebudget.
- If it holds the push as over budget, I write the rebudget line in `.agent/state/collaboration/review-rebudgets.md` in this worktree's copy, never the main checkout's.

**5. After the push, reply to each of the five threads and resolve it.** First I re-run the step 1 query to confirm the PR is still open and the head is my new commit. Each reply is posted as the bot and looks like this:
```
**Over-bar.** Cured in SHA:<sha of the commit that fixed it>: <what changed, and the test that pins it>.
— <seat name> (<six-hex session prefix>)
```
Then I resolve the thread. I'd use `agent-tools`' own reply and resolve commands if it has them; I haven't confirmed that, so I'd check its help output first. Otherwise I'd use these GraphQL calls with the bot's token:
```sh
gh api graphql -f query='mutation{addPullRequestReviewThreadReply(input:{pullRequestReviewThreadId:"<id>",body:"…"}){comment{id}}}'
gh api graphql -f query='mutation{resolveReviewThread(input:{threadId:"<id>"}){thread{isResolved}}}'
```
If a fix landed in a different file from the line the thread points at, the reply names where the fix actually is.

**6. Check where each reviewer stands on the new commit.**
```sh
pnpm agent-tools pr state 418
```
Both reviewers have already reviewed an earlier commit, so they will most likely show as not owed anything. A push does not mean I re-request them. I'd ask for a new round only for a stated reason, for example if a fix grew the code meaningfully:
- Copilot: `merge-bot pull-request request-review --pr 418`
- Codex: post an `@codex review` comment as the bot

Either request goes out only after this final push, and I confirm it registered in GraphQL `reviewRequests`.

**7. Watch until it merges or closes.** A background loop does the full PR read from step 1 every 60 seconds and prints a line only when something changes, plus a periodic heartbeat. On every change I re-read everything as in step 1. Any new finding gets the same treatment: verify it, then fix it in one batched push or reject it with a signed reason.

**8. Merge.** I merge once every check is green (with every required check present by name), there are zero unresolved threads, nothing is waiting for a reply, and each reviewer has either reviewed the new commit or isn't owed a review of it:
- Post a short comment on the PR first, signed like the replies: the five threads, the commits that fixed them, and my own read that the change does what it says.
- Then `pnpm agent-tools merge-bot merge --pr 418`. It recalculates the verdict itself, makes a merge commit (never squash, never `--admin`), and refuses by name if anything is unsettled.
- Tell you it has merged at that moment.
- Read everything on the PR once more in case a review arrived during the merge.
- Delete the branch with `merge-bot retire`, not `git push --delete`.
