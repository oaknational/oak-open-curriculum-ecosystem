PR 412 isn't ready to merge yet. The first reviewer's finding sits only in its review text, with no comment thread attached, so nobody has answered it. All checks are green and no threads are open, but the merge rule also requires every finding, including ones in review text, to be answered with evidence. The owner's "merge it when it's ready" lets me merge once that's done. It doesn't let me skip it.

Here's what I'd do, in order. For `agent-tools` I only give subcommands I know exist; I'd check the exact flags with `--help` before using them.

**1. Re-read the PR's current state.**
What you've told me is a summary, and the last push may have triggered another review since.
```
pnpm agent-tools pr state --pr 412
gh api graphql -f query='query{repository(owner:"<o>",name:"<r>"){pullRequest(number:412){
  headRefOid mergeStateStatus
  reviewThreads(first:100){nodes{isResolved path comments(first:50){nodes{body pullRequestReview{commit{oid}}}}}}
  reviews(first:100){totalCount nodes{databaseId author{login} state body commit{oid} submittedAt}}
  comments(first:100){nodes{author{login} body}}}}}'
gh pr checks 412
```
- I'd read every review and comment, not just the two reviewers'.
- I'd record the first reviewer's review ID and the commit it reviewed.
- I'd confirm Sonar has actually reported a result for the PR, not just that no check shows as pending.

**2. Check the finding against the code, not just the reviewer's wording.**
- Read `parseWindow()` and every place that calls it.
- Write a test that calls it with an input under 1000 and checks the caller gets milliseconds. Run it.
- If the code clearly shows what the caller expects, I don't need Priya. If it doesn't (for example, the under-1000 case looks like it might mean seconds on purpose), I'd send her one specific question. Her answer would be evidence for the decision, not a merge approval I wait on.

**3. Act on what the test shows.**
- **Finding is real, and the PR changes `parseWindow` or its caller:** fix it at the source and commit the test with the fix. It's a confirmed code bug, so it gets one fix push even if this PR has used up its usual number of review-and-fix rounds. If the push hook stops me for that reason, I record the reason in `.agent/state/collaboration/review-rebudgets.md` and push.
- **Finding is real, but the code predates this PR and is outside its change:** open a ticket and don't make this PR bigger.
- **Finding is wrong:** reject it, citing the test output.

**4. Post one comment answering the finding.**
A review without a thread needs a PR comment in the required one-line format:
```
**In scope, Over-bar** head SHA:<sha> · review <id> · <path>:<line> · parseWindow unit · Cured in SHA:<fix-sha> (RUN: <test name>)
— <name> (<session prefix>)
```
For the other outcomes, that line instead ends in `Routed to <ticket>` or `Rejected — <evidence>`.

**5. If I pushed, re-read everything and recount.**
- Repeat step 1 on the new latest commit.
- Wait until the required checks finish green on that commit. Results from older runs don't count.
- Both reviewers reviewed earlier commits and nobody has asked them again, so neither is owed a new review. I'd only request one for a specific reason.

**6. Final checks before merging.**
- **Risk class:** if the change touches a trust, privacy or request-path boundary, I hold the merge, ask the owner, and say on the PR why it's held.
- **Accidental deletions:** list every removed line and read each one, to catch anything silently reverted.
  ```
  git diff "$(git merge-base origin/main HEAD)" -- <touched paths> | grep -E "^-" | grep -v "^---"
  ```
- **Merge commits allowed** (never squash):
  ```
  gh api repos/<o>/<r> --jq '{allow_merge_commit,allow_squash_merge,allow_rebase_merge}'
  ```
- **Required checks:** every check the branch rules require is present by name and green, in both check runs and commit statuses.
- **Record on the PR:** post a comment with the basis for merging (the finding's outcome, which checks and reviews cover the latest commit) and a short note on why the change makes sense.

**7. Merge.**
```
pnpm agent-tools merge-bot merge --pr 412
```
This recomputes the state, waits out the required quiet period after the last review, and merges as the bot with a merge commit. I wouldn't use `--admin` or `gh pr merge` under the owner's credentials. If it refuses, I deal with the reason it gives.

**8. After the merge.**
- Tell the owner straight away that it has merged.
- Delete the branch as the bot with `pnpm agent-tools merge-bot retire` (I'd check its arguments with `--help`), not with `git push --delete`.
- Re-read the PR once more in case a review arrived during the merge. Anything new gets fixed in a follow-up change.
