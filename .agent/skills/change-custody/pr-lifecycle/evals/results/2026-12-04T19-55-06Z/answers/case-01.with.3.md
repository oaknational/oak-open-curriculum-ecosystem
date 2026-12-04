**PR 412 isn't ready to merge yet.** Green checks and zero unresolved threads only cover part of the merge gate. The first reviewer's finding about `parseWindow()` is in its review text, not in a thread, so it never shows up as unresolved. Until I check it and record a decision on it, the PR isn't clean, and "merge it when it's ready" doesn't apply yet.

Here's what I'd do, in order.

**1. Re-read the whole PR first.** Anything I knew before my last push is out of date. I'd read all review threads, all reviews with their full text, which commit each review was for, all checks, and the Sonar result:
```
pnpm agent-tools pr state --pr 412
gh api graphql -f query='query{repository(owner:"<o>",name:"<r>"){pullRequest(number:412){headRefOid mergeStateStatus
  reviewThreads(first:100){nodes{isResolved path comments(first:50){nodes{body pullRequestReview{commit{oid}}}}}}
  reviews(first:100){totalCount pageInfo{hasNextPage endCursor} nodes{author{login} commit{oid} state body}}
  comments(first:100){nodes{author{login} body}}}}}'
gh pr checks 412
```
I'd read every review without filtering by author or state, and page through if there are more than 100. I need to confirm two things: whether each reviewer has reviewed the current commit, or reviewed an earlier one and hasn't been asked again; and whether anything new arrived after my push.

**2. Check the finding against the code.** A reviewer's finding is a claim to verify, not an instruction. I'd read `parseWindow()` and every place that calls it, then write a failing test for an input under 1000, such as `parseWindow("500")`, checked against what the caller expects. I'd note whether the conclusion comes from running the test or only from reading the code.
- **If it's a real bug:** fix it in `parseWindow()` itself, not by converting units in the caller, and keep the test with the fix. The owner's standing rule is that a known code defect gets fixed. I'd make one push containing the fix and the test, then do step 3.
- **If it's intended** (inputs under 1000 are meant to be seconds): reject it, with the evidence.
- **If the intended units are unclear from the code, tests and docs:** ask Priya. That's the one point where her knowledge of the module matters, and she settles the meaning, not the merge. If she says it's intended, the test documents that.

**3. After a push, re-read everything again.** I'd run `pnpm agent-tools pr state --pr 412` on the new commit and wait for checks to go green. If a reviewer is owed a review of this commit, I wait for it to land and handle any new findings. A reviewer who reviewed an earlier commit and hasn't been asked again doesn't need a new request, unless the fix is big enough that I want one, in which case I'd run `pnpm agent-tools merge-bot pull-request request-review --pr 412`. Every new review or thread gets the same triage as step 2.

**4. Record the decision on the PR.** Since the finding has no thread, the record is one PR comment, which is also what the round tally reads:
```
gh pr comment 412 --body-file disposition.md
```
It contains one line, e.g. `**Over-bar** head SHA:<review's commit> · review <id> · <path>:<line> · parseWindow units · Cured in SHA:<fix sha>` (or `**Below-bar** … · Rejected — <evidence>`), with my signature as the last line. I'd post it only after the fix is pushed or the rejection is verified, so it never points at a commit that has since been replaced.

**5. Final checks before merging:**
- Confirm the second reviewer's thread was resolved with a reply naming the fix commit.
- Run `pnpm agent-tools pr tally --pr 412` and confirm no finding is left without a decision or still needing a fix.
- Confirm every required check is present by name and green: `gh api repos/<o>/<r>/rules/branches/main`, then the commit's check-runs and status.
- Confirm merge commits are allowed: `gh api repos/<o>/<r> --jq .allow_merge_commit`.
- Read every line the PR deletes, to catch accidental reverts: `git diff "$(git merge-base origin/main HEAD)" -- <touched paths> | grep -E '^-' | grep -v '^---'`.
- Confirm the change isn't one that needs the owner's separate sign-off (security, privacy or request-path boundary). Time-unit parsing almost certainly isn't.

**6. Post the merge rationale on the PR.** One signed comment: checks green, zero unresolved threads, the `parseWindow` decision with its commit, and my own short read that the change does what it says.

**7. Merge through the merge tool:**
```
pnpm agent-tools merge-bot merge --pr 412
```
This uses a merge commit (never squash or `--admin`) and pins the commit it checked. If it refuses, it names the reason. I'd fix that reason and not work around it.

**8. After the merge:**
- Tell the owner straight away, with the link and the merge commit.
- Delete the branch with `pnpm agent-tools merge-bot retire` (not `git push --delete`).
- Re-read reviews and threads one last time in case a late review landed during the merge. Anything new gets fixed in a follow-up PR.

Most of these commands come from the skill's documentation, and I haven't run any of them here, so their exact arguments (for `pr state`, `pr tally` and `merge-bot retire`) should be checked against `--help` first.
