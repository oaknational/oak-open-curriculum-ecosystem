Here is what I'd do, in order. The main points: finish all three fixes before pushing anything, push everything once as the bot, and reply to the threads only after the push lands, so every reply cites a commit that is actually on the remote.

**1. Finish the three remaining fixes locally. Don't push and don't reply yet.**
Each fix ships with the test that would have caught the finding. Commit them the same way as the first two:
```
git add <paths> && git commit -m "<fix 3/5: ...>"   # likewise for 4/5 and 5/5
```
A push per fix would start a new bot review round each time. Replying to threads now would cite commits that aren't on the remote.

**2. Check the combined change as a whole.**
Five fixes from two reviewers can interact. Re-read the full diff, then run the deletion sweep and read every line it prints:
```
git diff "$(git merge-base origin/main HEAD)" -- <touched paths> | grep -E "^-" | grep -v "^---"
```

**3. Check that the PR is still open and the branch hasn't moved.**
```
gh pr view 418 --json state,headRefOid,mergeStateStatus
git fetch origin <branch> && git log HEAD..origin/<branch> --oneline   # must be empty
```
Then sync with the default branch if it's ahead. Use a merge, never a rebase:
```
git remote set-head origin --auto
DEFAULT=$(git symbolic-ref --short refs/remotes/origin/HEAD | sed 's#^origin/##')
git fetch origin "$DEFAULT" && git merge "origin/$DEFAULT"
```

**4. Push once, as the bot.**
```
pnpm agent-tools merge-bot push --branch <branch>
```
Not `git push`. The pre-push hook runs the full gate suite, including the review-cost gate, so a clean push counts as the local check.

**5. Re-read everything on the PR against the new tip.**
- Use GraphQL `reviewThreads` with `isResolved`, `path`, comment bodies and `pullRequestReview{commit{oid}}`. Not the REST comments endpoint.
- Read all reviews with full bodies and no filtering. This includes each reviewer's suppressed low-confidence findings, which never appear as threads.
- Read the checks (`gh pr checks 418`) plus the commit statuses, and confirm the Sonar gate reports a result for this PR.
- If anything new has appeared, it gets triaged in this same pass.

**6. Reply to and resolve each of the five threads.**
Each reply opens with `**Over-bar**`, then `Cured in SHA:<sha>` and a sentence on what changed, and ends with the signature line `— <name> (<session prefix>)`. Then resolve:
```
gh api graphql -f query='mutation{addPullRequestReviewThreadReply(input:{pullRequestReviewThreadId:"<id>",body:"<reply>"}){comment{id}}}'
gh api graphql -f query='mutation{resolveReviewThread(input:{threadId:"<id>"}){thread{isResolved}}}'
```
If a fix landed in a different file from the line the thread points at, the reply names where the fix actually is. If the review bodies hold suppressed findings, they get one-line dispositions in a PR comment, using the same marker plus `head SHA:<sha> · review <id> · <path>:<line> · item n of m ·`.

**7. Don't ask for another review by default.**
```
pnpm agent-tools pr state 418
```
Both reviewers reviewed an earlier commit, so after the push their review status should read UNOWED, which already counts as settled. I'd only request a new review (`pnpm agent-tools merge-bot pull-request request-review --pr 418`) if I had a stated reason, such as a fix I couldn't test myself.

**8. Watch until it settles, then merge.**
Run a compound GraphQL read every 60 seconds that prints only on change, until the PR is merged or closed. Merge once the checks pass by name, there are no unresolved threads, every finding has a disposition and no review leg is OWED. Use the bot path, merge commit not squash, never `--admin`:
```
pnpm agent-tools merge-bot merge --pr 418
```
After that: notify you that it merged, do one more full read of the PR in case a late review comes in (anything new goes to a follow-up branch), and delete the branch as the bot with `merge-bot retire`.

One thing I'd confirm first: whether `agent-tools` has its own command for replying to threads as the bot (check `.agent/reference/merge-bot.md`). The `gh api` calls in step 6 run as whoever `gh` is logged in as, which may not be the bot.
