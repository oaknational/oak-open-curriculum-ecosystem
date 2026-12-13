Here's what I'd do, in order. The pull request is merged, but it isn't finished yet: a review was still running at merge time, so its findings can land on merged code in the next few minutes, and the branch and worktree are still there.

**1. Confirm the merge, then tell the owner and the team.**
```sh
gh pr view 430 --json state,mergedAt,mergeCommit,headRefOid,baseRefName
git fetch origin --prune
```
I'd check that the state is `MERGED` and note the merge commit and the head commit. The merge bot did the merge, not me, so if nobody has told the owner yet, I tell them now: "PR 430 merged at <time> as <merge sha>; one review was still running at merge, so I'm doing the post-merge review read." I'd also post one message on the team's coordination stream that names PR 430 and says I'm handling its post-merge review. Every merge gets its own message.

**2. Wait for the second reviewer to finish.**
```sh
pnpm agent-tools pr state 430
```
I'd run this once a minute (no tighter polling) until no reviewer has a pending request and no review run is visibly in progress. If a source of review data can't be read, I name it in my report rather than waiting on it. I don't use `agent-tools:pr-watch --watch`, because it holds back all its output until it exits.

**3. Clean up the branch while waiting.** This doesn't depend on the review, because late findings never go onto the merged branch.
```sh
git -C <worktree-path> status --porcelain        # must be empty; otherwise stop and look at what's there
git merge-base --is-ancestor origin/fix/retry-backoff origin/main && echo ancestor
git worktree remove <worktree-path>
pnpm agent-tools merge-bot retire --branch fix/retry-backoff
git ls-remote --heads origin fix/retry-backoff    # expect nothing
git branch --list fix/retry-backoff               # expect nothing
```
The worktree has to go first, because `retire` refuses a branch that a worktree still holds. `retire` deletes the remote and local branches as the bot, after checking that the branch is already part of `main`. I wouldn't use `git push --delete`, which would delete it under my own login and prove nothing. The `--branch` flag is my best guess at the syntax, so I'd run `pnpm agent-tools merge-bot retire --help` first to check it. If the ancestor check failed (it shouldn't after a merge commit), I'd stop and ask the owner before deleting anything.

**4. Do one full review read once the second reviewer has finished.**
```sh
gh api graphql -f query='query{repository(owner:"<o>",name:"<r>"){pullRequest(number:430){
  reviewThreads(first:100){pageInfo{hasNextPage} nodes{isResolved path comments(first:50){nodes{author{login} body pullRequestReview{commit{oid}}}}}}
  reviews(first:100){pageInfo{hasNextPage} nodes{author{login} state body commit{oid} submittedAt}}
  comments(first:100){pageInfo{hasNextPage} nodes{author{login} body createdAt}}}}}'
gh pr checks 430
```
I'd read every review and comment in full, with no filtering by author or state. That includes any "suppressed low-confidence findings" section in a review body and the review tool's summary comment. If any list says there's another page, I fetch it.

**5. Act on each new finding.** For each one, I check it against the merged code and decide whether it's real.
- **Real:** I fix it on a new branch off `main`, for example `fix/retry-backoff-followup`, with its own PR, after checking the open-PR limit. Nothing goes on the merged branch. I reply on the 430 thread with a link to the follow-up PR, and only after that PR exists.
- **Not real:** I reply on the thread with the evidence and resolve it.
- **Nothing found:** I note that the second reviewer finished on head commit <sha> with no findings.

**6. Update the records, then stop.** I'd write any follow-up into a tracked place (the plan item or the thread record), not only in a chat message. I'd close my claims on the work, report the current open-PR count, and tell the owner the final state: "430 merged; post-merge read done: N findings → follow-up #X, or none; branch retired."

---

I'm assuming the owner has standing permission for deleting a branch that's already in `main`, so step 3 doesn't need an ask. If you'd rather approve the branch deletion yourself, I'd stop before `retire`.
