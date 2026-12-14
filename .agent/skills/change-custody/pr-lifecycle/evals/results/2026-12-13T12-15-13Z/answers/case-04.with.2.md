Here is what I would do, in order. In short: reject A with evidence, fix B in this PR, open a ticket for C and close its thread, make one push, check every review surface again, then merge through the merge tool as the bot.

**Note on commands:** the PR-workflow instructions I'm following name `agent-tools pr state`, `pr tally`, `merge-bot merge`, `merge-bot retire` and the `review-cost gate` pre-push hook. I have not checked their exact flag spelling in this repo. The `gh api graphql` calls are standard GitHub. The ticket command depends on your tracker, so I've left it as a placeholder.

### 1. Read every review surface before acting on the three threads
Three threads may not be all the feedback. Review bodies can hold findings that have no thread.
```sh
gh api graphql -F n=421 -f query='query($n:Int!){repository(owner:"<owner>",name:"<repo>"){pullRequest(number:$n){
  headRefOid mergeStateStatus
  reviewThreads(first:100){nodes{id isResolved path line
    comments(first:50){nodes{id body author{login} pullRequestReview{databaseId commit{oid}}}}}}
  reviews(first:100){nodes{databaseId author{login} state body commit{oid}}}
  comments(first:100){nodes{author{login} body}}}}}'
gh pr checks 421
pnpm agent-tools pr state --pr 421
```
I'd read all review bodies, with no filter by login or state. That includes any suppressed or low-confidence block.

### 2. Decide each thread before writing any code
- **A: wrong, so reject it.** Line 40 reads `billing.grace_period_days` first and falls back to `billing.grace_days`. `config.fallback.test.ts` asserts that order and passes in CI.
- **B: correct and inside the ticket, so fix it here.** The ticket is "rename the key", and a missed read is that same rename left unfinished.
- **C: correct but outside the ticket, so open a ticket and close the thread.** Validation has never existed and is unrelated to the rename. Ten lines plus a test is new hardening the ticket didn't ask for. That kind of mid-review addition is where new bugs come from, and the reviewer would then review the new code too. I won't write it in this PR.

### 3. Fix B and look for any other missed reads
```sh
git fetch origin && git status          # confirm the branch tip hasn't moved
git grep -nE 'grace_days|graceDays|GRACE_DAYS' -- . ':!node_modules'
```
The only expected hits are the fallback on `billing/config.ts:40` and its test. Any other hit is part of the same fix and goes in the same commit. Then:
- change the read in `billing/invoice.ts` to `billing.grace_period_days`
- add a test showing that `invoice.ts` uses the grace period when the config has only the new key. Without this test the fix can't be shown to work.
- run the repo's local checks (`pnpm test`, lint, typecheck) and commit using the commit skill.

### 4. Push once
`git push`. The pre-push `review-cost gate` checks the review-round budget. If it says the budget is used up, I write the one-line note it asks for. I don't force past it.

### 5. Reply on each thread after the push, as the bot, then resolve it
I wait for the push so the B reply can cite the real commit.
- **A:** `**Below-bar.** Rejected: line 40 reads `billing.grace_period_days` first and falls back to `billing.grace_days` only when it is absent; `config.fallback.test.ts` asserts that order and passes (evidence: READ of the source + RUN in CI on <sha>).` followed by the signature line `— <name> (<prefix>)`
- **B:** `**In scope, over-bar.** Cured in SHA:<sha>: invoice.ts now reads `billing.grace_period_days`; paired test <name>; repo sweep `grace_days|graceDays|GRACE_DAYS` → only the intentional fallback remains.` followed by the signature line
- **C:** first create the ticket, a short pointer rather than a spec ("loadBillingConfig() accepts non-positive grace_period_days; add validation + test", linking the thread). Opening the ticket is how the Director hears about it, so no separate message. Then reply `**Out of scope, over-bar.** Routed to <TICKET-ID>: true, but validation predates and is unrelated to the rename story.` followed by the signature line.

Each reply uses `addPullRequestReviewThreadReply` and then `resolveReviewThread {threadId}`. A closed ticket-routed thread is the intended end state, not something to leave open.

### 6. Check everything again on the new commit
- Re-run step 1's query and `pnpm agent-tools pr state --pr 421`, and confirm the PR is still OPEN.
- Confirm checks are green by name on the new commit, including Sonar's verdict.
- A new bot round on the new commit gets read and decided the same way.
- I don't re-request a review just to fill a slot.
- Confirm the PR description still matches the diff. It should say every read now uses the new key, the old key is only a fallback, and validation went to `<TICKET-ID>`.

### 7. Merge
- Check for accidental deletions: `git diff "$(git merge-base origin/main HEAD)" -- billing/ | grep -E '^-' | grep -v '^---'`.
- Post a short comment on the PR giving the merge reasons: the three decisions, the sweep result, and checks green.
- Then `pnpm agent-tools merge-bot merge --pr 421`. That's a merge commit as the bot, never `--admin`. If it refuses, I act on the reason it names. The usual one is the quiet window after the last review, which it waits out itself.

### 8. After the merge
- Tell you it merged, as it happens.
- Delete the branch: `pnpm agent-tools merge-bot retire` for the branch.
- Read the review surfaces one last time for anything that arrived during the merge. Anything found gets fixed in a follow-up.
