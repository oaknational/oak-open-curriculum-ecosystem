Nothing on PR 430's branch gets fixed after the merge, and nothing new is pushed to it. Late findings go to a new branch cut from `main`. The order below follows the repository's PR lifecycle skill (its after-merge and merge steps). I haven't run any of this, and I haven't confirmed the exact flags of `merge-bot retire`, so I'd check `--help` before using it.

### 1. Tell the owner and the team, now
The skill says the owner is told at the merge. If nobody told them in the last four minutes, I tell them now: "PR 430 (`fix/retry-backoff`) merged into `main` via the merge bot at <time>. One automated reviewer was still running at the merge. I'm waiting for it and will do one post-merge review sweep." I post the same message on the team's coordination channel and say that I'm handling PR 430's post-merge sweep.

### 2. Confirm what actually happened
```sh
gh pr view 430 --json state,mergedAt,mergeCommit,headRefOid,baseRefName
pnpm agent-tools pr state 430
```
I note the merge commit and the head commit that merged (`headRefOid`). `pr state` shows which reviewer still has a review requested or running.

### 3. Delete the merged branch, as the bot
First I prove the branch is fully contained in `main`:
```sh
git fetch origin
git merge-base --is-ancestor origin/fix/retry-backoff origin/main && echo ANCESTOR
```
If it is, I delete the remote branch through the bot, which deletes it only if it hasn't moved and then reads it back:
```sh
pnpm agent-tools merge-bot retire --branch fix/retry-backoff
git ls-remote --heads origin fix/retry-backoff   # expect empty output
```
I don't use `git push --delete`, because that goes out under my own sign-in instead of the bot and proves nothing. If the ancestor check fails, the branch has commits that aren't in `main`. Then I stop and ask the owner instead of deleting it.

Then the local worktree. I check it before removing anything:
```sh
git -C <worktree-path> status --porcelain        # must be empty
git log origin/main..fix/retry-backoff --oneline # must be empty
git worktree remove <worktree-path>
git branch -d fix/retry-backoff                  # -d, not -D
```
If either check prints anything, I stop and save that work on a new branch first.

### 4. Wait for the second reviewer to finish
The reviewer still running at the merge may post findings on the merged code. I re-run `pnpm agent-tools pr state 430` about once a minute, not in a tight loop. I wait until that reviewer has no open request, no review run is still visible, and its review has landed or about ten minutes have passed since the merge.

### 5. One full post-merge review sweep
Once nothing is still running, I read everything once, through GraphQL rather than REST alone:
```sh
gh api graphql -f query='query{repository(owner:"<owner>",name:"<repo>"){pullRequest(number:430){
  headRefOid
  reviews(first:100){nodes{author{login} commit{oid} state submittedAt body}}
  reviewThreads(first:100){nodes{isResolved comments(first:50){nodes{author{login} body path line pullRequestReview{commit{oid}}}}}}
  comments(first:100){nodes{author{login} body createdAt}}
}}}'
gh pr checks 430
```
I read every review body in full, including findings the reviewer marked as suppressed and any summary comment it rewrote. I also check that CI on `main` is green after the merge commit.

### 6. Deal with every finding
- **A real defect:** I cut a new branch from current `main` (e.g. `fix/retry-backoff-followup`), fix it there, and open a new PR. That PR goes through the full review process and the open-PR limit like any other.
- **Not worth fixing, or wrong:** I reply on PR 430 with the standard signed reply: whether it clears the bar, then "Rejected" with the reason or "Routed to <tracked home>".
- **Nothing found:** I note that the sweep came back clean.

### 7. Close out
- I record any follow-up pointer somewhere tracked (the owning plan or the thread record), not only in a chat message.
- I update the continuity notes and close any claim I hold on this work.
- I tell the owner the result: branch deleted (with the read-back), second reviewer finished, and either zero findings or the findings with where each went, plus the current open-PR count.

If the owner says it's settled before step 5 is done, their word stands and I skip the rest of the sweep.
