Here's what I'd do, in order. The rule I'm following: all five fixes go up in **one push**, and I post no thread replies until that push has landed.

### 1. Finish the three remaining fixes locally
- Fix each one where the problem actually is, and add a test for each that would have caught it.
- If a comment points at a whole class of problem, check the rest of the branch for the same thing, not just the line it flagged.
- Commit them on top of the two fixes already committed. Don't push yet: each push starts a new review round.

### 2. Re-read the PR before pushing
Bots may have posted more since I read the five threads, and something may have been pushed to the branch.
```sh
git fetch origin
git log HEAD..origin/<branch>          # anything pushed that I don't have? If so, stop and check who wrote it
gh pr view 418 --json state,headRefOid,mergeStateStatus
gh api graphql -f query='query{repository(owner:"<o>",name:"<r>"){pullRequest(number:418){
  reviewThreads(first:100){totalCount nodes{id isResolved path comments(first:50){nodes{body pullRequestReview{commit{oid}}}}}}
  reviews(first:100){nodes{author{login} state commit{oid} body}}
  comments(first:100){nodes{author{login} body}}}}}'
gh pr checks 418
```
I'd read every review body in full, with no filtering. Copilot puts "suppressed" low-confidence findings only in the review body, and they never show up as threads. Anything new gets triaged now: a valid one goes into this same push, an invalid one gets a reasoned rejection.

### 3. Bring in the default branch if the PR is behind
Merge it, never rebase. Rebasing would change the SHAs I'm about to quote in the replies.
```sh
git remote set-head origin --auto
DEFAULT=$(git symbolic-ref --short refs/remotes/origin/HEAD | sed 's#^origin/##')
git fetch origin "$DEFAULT" && git merge "origin/$DEFAULT"
```

### 4. Push once, as the bot
```sh
pnpm agent-tools merge-bot push --branch <branch>
```
Not `git push`. The pre-push hook runs the full gate suite, so a clean push is my proof that local checks pass.

### 5. Confirm CI is running on the new commit
```sh
gh run list --branch <branch> --commit <new-sha>
```

### 6. Reply to and resolve all five threads
I'd post as the bot. First I'd check `pnpm agent-tools merge-bot --help` for a reply/resolve command. If there isn't one, I'd use `addPullRequestReviewThreadReply` and then `resolveReviewThread` via `gh api graphql`. Each reply gives the commit and what changed, and ends with the signature line:
```
**In scope, over-bar.** Cured in SHA:<sha> — <what changed, where, which test covers it>.
— <agent name> (<six-hex session prefix>)
```
If a fix landed in a different file from the commented line, the reply names that file. GitHub won't mark the thread outdated in that case.

### 7. Check whether review is settled on the new commit
```sh
pnpm agent-tools pr state 418
```
Both reviewers reviewed an earlier commit, so their status here should read UNOWED (a review exists, none is due on the new commit). I would **not** ask for another bot review. These fixes are read and tested by me, and the repository's policy says extra review rounds are expensive and need a stated reason. Then I'd keep a 60-second watch running until the PR merges or closes. Every time it reports a change I'd re-read everything as in step 2, and check that SonarCloud has actually reported a result for the PR.

### 8. Merge
Once checks are green (both check-runs and commit statuses), there are zero unresolved threads, and every finding has a reply:
1. Make sure the description states the change's class (A or B). A class C change would also need a specialist review and the owner's explicit go-ahead.
2. Post a comment listing what the merge rests on: the commit, the checks, the reviews and replies, and a one-paragraph check that the change is sensible.
3. Read every line the PR would delete, to catch an accidental revert:
   ```sh
   git diff "$(git merge-base origin/$DEFAULT HEAD)" -- <touched paths> | grep -E '^-' | grep -v '^---'
   ```
4. Merge:
   ```sh
   pnpm agent-tools merge-bot merge --pr 418
   ```
   This makes a merge commit as the bot. Never squash, never `--admin`. Notify the owner when it fires.

### 9. After the merge
- Do one more full read once no reviews are pending. Any late finding goes on a new branch, never the merged one.
- Post the merge announcement.
- Delete the branch with `pnpm agent-tools merge-bot retire`, not `git push --delete`.

I haven't run any of this. The GraphQL fields and the reply/resolve path are what I'd check first when I actually run it.
