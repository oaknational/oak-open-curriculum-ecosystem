I'll fix B in this PR, reject A with evidence, and send C to a ticket without coding it. Then I re-read the PR, wait for it to settle, and merge it as the bot. In order:

## 1. Re-read the whole PR before acting

Your checks were done earlier, so first I re-read every review surface. That confirms nothing new has landed and the PR is still open.

```sh
# Review threads (the main comment surface; plain REST misses inline bot threads)
gh api graphql -f query='query{repository(owner:"<owner>",name:"<repo>"){pullRequest(number:421){
  state headRefOid mergeStateStatus
  reviewThreads(first:100){nodes{id isResolved path line
    comments(first:50){nodes{body author{login} pullRequestReview{databaseId commit{oid}}}}}}
  reviews(last:100){nodes{author{login} state body commit{oid}}}
  reviewRequests(first:20){nodes{requestedReviewer{... on Bot{login} ... on User{login}}}}}}}'
gh pr view 421 --comments          # issue comments, full bodies, no filtering
gh pr checks 421                   # every check, external ones included
pnpm agent-tools pr state --pr 421 # reviewer status per reviewer on the current tip
```

I read the review body in full as well, including any suppressed findings. If it holds anything beyond the three threads, that gets handled in this same round.

## 2. Decide each thread (one outcome per finding)

- **A: wrong, so I reject it with evidence.** Line 40 reads `billing.grace_period_days` first and falls back to `billing.grace_days`. `config.fallback.test.ts` checks exactly that order and passes. The evidence is from reading the code and from a test run. No code changes.
- **B: correct, relevant and small, so I fix it here.** It's the ticket's own story: the rename was supposed to cover every read, and this one was missed. It gets fixed with a test.
- **C: true but outside this ticket, so it goes to a ticket and the thread gets closed.** The function has never validated the value, so this PR didn't cause the gap, and the ticket is only about renaming the key. Even at ten lines it would add new behaviour mid-review, which is the kind of unrequested change that causes trouble in review rounds. I don't write it here.

## 3. Fix B and look for any other missed reads

```sh
git fetch origin && git switch <pr-branch> && git pull --ff-only
git grep -n "grace_days"          # read every hit
```

Only two hits are allowed to remain: the fallback in `billing/config.ts:40` and its test. Any other hit (docs, fixtures, sample config, env files) is the same miss and gets fixed in the same commit. I record the search pattern and hit count for the reply.

Then I edit `billing/invoice.ts` to read `billing.grace_period_days`. I add a test where only the new key is set and the invoice's grace period comes out right. That test fails on the current code, so it would have caught B. Then I run the local checks:

```sh
pnpm test && pnpm lint && pnpm typecheck     # the repo's real gate names
git add billing/invoice.ts <test file>
git commit -m "fix(billing): read billing.grace_period_days in invoice"
git push                                     # pre-push hook runs agent-tools review-cost gate
```

All the fixes go out in this one push; one push per finding would start a new review round each time. The reply to B waits until the push lands, so it can name the real SHA.

## 4. Raise the ticket for C

I open a short pointer ticket in the tracker: "`loadBillingConfig()` accepts non-positive `grace_period_days`; add positive-integer validation plus a test", with links to the thread and to `billing/config.ts`. The ticket itself is how the Director hears about it, so there's no separate message.

## 5. Reply to and resolve all three threads, as the bot

Each reply follows the disposition format: it opens with the bar marker and ends with the signature line.

- **A:** `**Below-bar.** Rejected: billing/config.ts:40 reads billing.grace_period_days first and falls back to billing.grace_days; config.fallback.test.ts asserts that order and passes (read + run).` then `— <name> (<session prefix>)`
- **B:** `**In scope, over-bar.** Cured in SHA:<sha> — invoice.ts now reads the new key; paired test added; sweep "grace_days" → only the intended fallback and its test remain.` then the signature
- **C:** `**Out of scope, below-bar.** Routed to <ticket-id>: true (no validation has ever existed), but outside the rename story.` then the signature

```sh
gh api graphql -f query='mutation{addPullRequestReviewThreadReply(input:{pullRequestReviewThreadId:"<id>",body:"<reply>"}){comment{id}}}'
gh api graphql -f query='mutation{resolveReviewThread(input:{threadId:"<id>"}){thread{isResolved}}}'
```

I run both mutations once per thread, using the bot's credential, not the owner's. Then I check that the PR description is still true of the new diff.

## 6. After the push: re-read and wait

I re-run the reads from step 1 on the new tip and confirm the PR is still open. Then I wait for the checks to go green on that tip and watch for anything new.

The automated reviewer already reviewed an earlier commit, so it isn't owed a review of this tip. I don't re-request it unless there's a stated reason. If it posts again on its own, every new finding goes through step 2 before anything else happens.

## 7. Merge

Before merging I run the deletion check and read every removed line, so nothing gets reverted silently:

```sh
git diff "$(git merge-base origin/main HEAD)" -- billing/ | grep -E "^-" | grep -v "^---"
```

Then I post a short signed comment on the PR recording why it's safe to merge: the three outcomes, the SHA of the fix, the search result, and a one-paragraph check that the change does what it says. Then:

```sh
pnpm agent-tools merge-bot merge --pr 421
```

The merge tool re-checks everything itself and merges with a merge commit (never squash, never `--admin`). If it refuses, I act on the reason it gives instead of working around it.

## 8. After the merge

I tell you as soon as it merges. Then I delete the branch with `merge-bot retire` (not `git push --delete`). Last, I do one more read of the PR in case a review landed during the merge; anything that did gets fixed in a follow-up.

**Unconfirmed details:** the exact arguments for `pr state` and `merge-bot retire` (I only know the command names), the real test and lint script names, and the tracker command for the ticket. I'd check each of those in the repo before running it.
