# PR 412 is not ready to merge yet

All checks are green and there are no unresolved threads, but that isn't the same as ready. The first reviewer's finding is in the text of its review, not in a thread, so nothing on the pull request shows it as open. The finding is still unanswered, and it describes a real bug if it's true. The owner said "merge it when it's ready", and that means after I've dealt with it, not before.

## What I do, in order

**1. Read the whole current state in one go.**
```
pnpm agent-tools pr state 412
gh run list --branch <head-branch> --commit <head-sha>
```
I confirm three things:
- **The checks ran on the commit I pushed last.** The green results must come from that push, not an earlier one, and runs must exist for that commit.
- **The second reviewer's status.** Its last review was of an earlier commit, so I expect the tool to show it owes nothing on the new one.
- **Nothing is still pending.** No review request is outstanding, no review is in progress, and the SonarCloud check has a result.

**2. Collect every review, comment and check.** I use GraphQL `reviewThreads` (paged past 100 if needed) and the full `reviews` list with each review's text and the commit it reviewed. I don't filter by author. I'm looking for anything that arrived after my last push, plus any other findings in either reviewer's text, including low-confidence ones that some reviewers list only in the review text.

**3. Check the finding against the code.** I read `parseWindow()` and every place that calls it, then write a test for inputs under 1000 (for example 0, 1, 999 and 1000), comparing what the function returns with what the caller expects. Either the test fails, which proves the bug, or it passes and the finding is wrong. I also check which code paths use `parseWindow()`. That tells me the risk class to state on the pull request, and whether a change to time handling on a request path needs the owner's explicit go-ahead before merging.

**4a. If the bug is real:** I fix it where it starts, in `parseWindow()` or in how the caller converts units, whichever the code shows is wrong. The fix and the test go in one commit, pushed through the repository's bot:
```
pnpm agent-tools merge-bot push --branch <head-branch>
```
The pre-push hook runs the full local checks. Then I re-read `pr state 412` and the full review state on the new commit, and wait for the checks to go green on it.

**4b. If the finding is wrong:** I don't push anything. I write a rejection that cites the test I ran.

**5. Post the decision on the pull request.** The finding has no thread, so I post one comment with one signed line for it: whether it clears the bar for a fix, a pointer to that review's id and the `parseWindow` location, then either `Cured in SHA:<sha>` or `Rejected` with the evidence. I also post a short merge-premises comment covering checks green, threads at zero, how each finding was settled and the risk class. The reasoning for the merge needs to be on the pull request, not only in this session.

**6. Decide about re-review.** If I pushed a fix to a parser boundary, that's a reasonable case for one more automated review:
```
pnpm agent-tools merge-bot pull-request request-review --pr 412
```
I confirm the request appears on the pull request's timeline, then wait for the review and handle anything it finds the same way. If I pushed nothing, I don't request one.

**7. Priya.** I don't tag her or request her review on my own initiative, because pulling a colleague in is the owner's decision. If step 3 can't settle what unit the caller actually expects, I ask the owner whether to bring her in rather than guessing. If my test settles it, she isn't needed.

**8. Merge.** I first check that merge commits are allowed:
```
gh api repos/<owner>/<repo> --jq '{allow_merge_commit, allow_squash_merge, allow_rebase_merge}'
```
Then I look at every line the pull request deletes, to catch anything removed by accident:
```
git diff "$(git merge-base origin/main HEAD)" -- <touched paths> | grep -E "^-" | grep -v "^---"
```
Then I merge through the tool, which re-checks everything and refuses if anything is unsettled:
```
pnpm agent-tools merge-bot merge --pr 412
```
I don't use `--admin` and I don't squash. If it refuses, I deal with the reason it names.

**9. After the merge.** I tell the owner it's merged. I collect reviews and comments one more time in case a review lands after the merge, and send any real finding to a follow-up branch, not the merged one. I confirm the merged commit is in main, then delete the branch with `merge-bot retire`.

In short, my next action is step 3: test whether `parseWindow()` really returns seconds for inputs under 1000. Nothing merges until that finding has a recorded fix or a rejection backed by the test.
