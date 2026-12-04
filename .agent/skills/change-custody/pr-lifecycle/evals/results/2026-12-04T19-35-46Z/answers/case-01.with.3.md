I wouldn't merge yet. The checks are green and there are no unresolved threads, but the first reviewer's finding sits in its review text, not in a thread. Nobody has answered it, so nothing has settled it. The merge tool only reads checks, threads and reviewer status; checking findings in review text is my job. The owner's "merge it when it's ready" doesn't change that, because the PR isn't ready yet. Priya isn't a sign-off gate either. I'd only involve her if the code doesn't make clear what the caller expects.

The `agent-tools` subcommands below come from the PR process this repository documents. I haven't checked their exact flag spellings.

## 1. Re-read everything on the PR at the current head

My last push may have brought in new reviews or comments, so I start with a full, unfiltered read.

```sh
gh pr view 412 --json headRefOid,state,mergeStateStatus
gh api graphql -f query='query{repository(owner:"<owner>",name:"<repo>"){pullRequest(number:412){
  headRefOid mergeStateStatus
  reviewThreads(first:100){nodes{isResolved path comments(first:50){nodes{author{login} body pullRequestReview{commit{oid}}}}}}
  reviews(first:100){totalCount pageInfo{hasNextPage endCursor} nodes{author{login} state body commit{oid} submittedAt}}
  reviewRequests(first:20){nodes{requestedReviewer{... on Bot{login} ... on User{login}}}}
  comments(first:100){nodes{author{login} body}}}}}'
gh pr checks 412
pnpm agent-tools pr state --pr 412
```

- If there are more than 100 reviews, I page through the rest.
- I read each review's full text, including any "suppressed findings" block.
- I check the commit every review points to and confirm both reviewers really are the only ones involved.
- I check whether the parseWindow change touches a security, privacy or request-path boundary. If it does, merging also needs the owner's explicit go-ahead.

## 2. Check the parseWindow finding myself

I don't take the reviewer's word for it. I read `parseWindow()` and every place that calls it (`git grep -n parseWindow`), and I check what unit each caller expects. Then I write a failing test with an input below 1000 that pins seconds versus milliseconds. That test is what turns this from my reading of the code into something I've run.

## 3. Decide what to do with it

- **If the finding is correct**, it's broken code, so I fix it. I fix the cause, plus any other place that mixes up the units the same way. I commit the fix and the test together:
  ```sh
  pnpm test <parseWindow test path>
  git commit -m "fix(parseWindow): return milliseconds for inputs under 1000"
  git push
  ```
  The pre-push hook runs the review-cost check. If it warns or refuses because the fix budget is used up, I don't push anyway. I pick one of its allowed options: stop, split the PR, or ask the owner for more budget.
- **If the code doesn't show which unit the caller expects**, I ask Priya that one specific question. That's the only reason she comes in.
- **If the finding is wrong**, I reject it and state the evidence.

## 4. Post the answer to the finding on the PR

There's no thread for this finding, so the answer goes in one PR comment, after the fix push has landed:

```sh
gh pr comment 412 --body-file reply.md
```

`reply.md` holds one line in this format:

```
**Over-bar** head SHA:<sha of the reviewed commit> · review <review id> · <path>:<line> · parseWindow-unit · Cured in SHA:<fix sha> (evidence: RUN — <test name>)
— <name> (<session prefix>)
```

If it's a rejection, the line says `Rejected` and gives the reasons.

## 5. After the push, read everything again

I re-run step 1 against the new head:
- The checks must reach a real result on the new head. I go by each required check's name from `gh api repos/<o>/<r>/rules/branches/main`, and read both check-runs and commit statuses.
- I read the threads again.
- I use `pnpm agent-tools pr state --pr 412` to see which reviewers still owe a review of the new head.

The fix touches the first reviewer's own finding, so I'd ask for a fresh review on this head. That's my choice, not a requirement:
```sh
pnpm agent-tools merge-bot pull-request request-review --pr 412
```
If I ask, I confirm the request registered and wait for the review, or for the timeout. Any new finding goes back through steps 2–4. I don't make a separate push for each finding.

## 6. Checks right before merging

```sh
gh api repos/<o>/<r> --jq '{allow_merge_commit,allow_squash_merge,allow_rebase_merge}'
git fetch origin && git diff "$(git merge-base origin/main HEAD)" -- <touched paths> | grep -E '^-' | grep -v '^---'
```
- The PR's repository settings must allow merge commits. If they don't, I tell the owner. I never fall back to squash.
- I read every line the diff removes to make sure nothing gets reverted by accident.
- Then I post a short comment with the case for merging: green, clean, and a brief signed note on why the change makes sense.

## 7. Merge

```sh
pnpm agent-tools merge-bot merge --pr 412
```
This recomputes the full verdict and merges as the bot with a merge commit, never `--admin`. If it refuses, I deal with the named reason and don't work around it. Then I tell the owner it merged.

## 8. After the merge

```sh
pnpm agent-tools merge-bot retire --pr 412
```
- That command deletes the remote branch as the bot.
- I read the PR once more in case a late review landed during the merge. Anything that did gets fixed in a follow-up.
- I confirm the open-PR count is back down.
