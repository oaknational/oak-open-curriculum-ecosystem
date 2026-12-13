The rule I'm applying: the ticket's story decides what gets fixed in this PR, not the reviewer's suggestions. So A is rejected with evidence, B is fixed here because my rename caused it, and C gets its own ticket and its thread is closed.

## Decisions

| Thread | Is it true? | Decision | Why |
|---|---|---|---|
| A: fallback order wrong | No | **Reject** | Line 40 reads `grace_period_days` first and falls back to `grace_days`. `config.fallback.test.ts` tests exactly that order and passes in CI. |
| B: `invoice.ts` still reads the old key | Yes | **Fix in this PR** | The ticket is the rename, and my rename missed this read. The bug comes from this PR's own change. |
| C: validate a positive integer | Yes | **New ticket, then resolve the thread** | The function has never validated the value, so it's not something this PR broke. Adding the check would make the PR about more than the rename. Ten lines is cheap, but a cheap fix that the ticket didn't ask for is still a scope change. |

## Steps, in order

**1. Fetch the latest state before writing anything.** Something may have arrived since I last looked.
```sh
git fetch origin && git switch <pr-421-branch> && git pull --ff-only
gh pr view 421 --json state,headRefOid,mergeStateStatus
pnpm agent-tools pr state --pr 421
```
I read all review threads (GraphQL `reviewThreads`) and all review bodies, with no filter, including any suppressed findings in the bodies. If the reviewer raised more than these three, each one gets the same treatment.

**2. Find every other place that uses the old key**, not just the one in `invoice.ts`:
```sh
git grep -n -e 'grace_days' -e 'graceDays'
```
Every hit outside the deliberate fallback on `config.ts:40` and its test gets changed: code, fixtures, docs, sample configs.

**3. Fix B and add the test that would have caught it.** Change the read in `billing/invoice.ts` to `billing.grace_period_days`, plus any other hits from step 2. Add a test showing that invoice computation uses `grace_period_days` when only the new key is set.

**4. Run the checks locally, then make one commit with the fix and its test:**
```sh
pnpm test && pnpm lint && pnpm typecheck
git add billing/invoice.ts <test file> <other swept files>
git commit -m "fix(billing): read billing.grace_period_days in invoice.ts"
```

**5. Check for accidental deletions:**
```sh
git diff "$(git merge-base origin/main HEAD)" -- billing/ | grep -E '^-' | grep -v '^---'
```
Every printed line should be an intended removal of the old key.

**6. Push once.** The pre-push hook runs `agent-tools review-cost gate`. If it says `warn`, my reply says what I'm doing about it. If it holds the push because the review budget is spent, I add one line to `.agent/state/collaboration/review-rebudgets.md` in this worktree before pushing again.
```sh
git push
```

**7. Raise the ticket for C.** It's a short pointer ticket in the project's tracker, not a spec: "`loadBillingConfig()` accepts a negative `grace_period_days`; add positive-integer validation and a test. Found in review of PR 421." Raising the ticket is how the Director hears about it, so I don't send a separate message.

**8. Reply to each thread as the bot, then resolve it.** Replies wait until the push has landed, so B's reply names a commit that exists. Each reply follows the signed format:

- **A:** `**Out of scope, below-bar.** Rejected: config.ts:40 reads billing.grace_period_days first and falls back to billing.grace_days only when it is absent; config.fallback.test.ts asserts that order and passes on <SHA> (evidence: RUN, CI).` Last line: `— <name> (<prefix>)`.
- **B:** `**In scope, over-bar.** Cured in SHA:<sha>: invoice.ts now reads billing.grace_period_days; test added; repo-wide grep for grace_days found <n> hits, all cured except the deliberate fallback.` Last line: the signature.
- **C:** `**Out of scope, below-bar.** Observation verified true, but it predates this PR and the ticket is the rename only. Routed to <TICKET-ID>.` Last line: the signature.

```sh
gh api graphql -f query='mutation{addPullRequestReviewThreadReply(input:{pullRequestReviewThreadId:"<id>",body:"<reply>"}){comment{id}}}'
gh api graphql -f query='mutation{resolveReviewThread(input:{threadId:"<id>"}){thread{isResolved}}}'
```
I post these as the bot, not under anyone's own account.

**9. Check the PR description still matches the diff.** It should mention `invoice.ts` now. If I edit it, I read it back to confirm the edit stuck.

**10. Re-check everything after the push.** Threads, unfiltered reviews, `gh pr checks 421`, and whether Sonar has reported on the new commit. Then:
```sh
pnpm agent-tools pr state --pr 421
```
The reviewer reviewed an earlier commit and I haven't asked for another round, so I expect its status to read UNOWED, meaning it doesn't need to review again. I won't re-request it just to get a fresh review. If it reviews the new commit anyway, every new finding goes through the same triage before anything else happens.

**11. Merge through the bot's merge command.** It re-checks checks, threads and reviewer status itself, and waits out its quiet window:
```sh
pnpm agent-tools merge-bot merge --pr 421
```
Before running it I confirm three things myself: zero unresolved threads, nothing in the review bodies left without a reply, and the B fix commit on the branch. It's a merge commit, never squash, and never `--admin`. If it refuses, I read the reason it names and fix that.

**12. Right after the merge:**
- Tell the owner it has merged.
- Delete the branch as the bot: `pnpm agent-tools merge-bot retire` for this branch.
- Read the PR once more for any review that landed during the merge, and fix anything real in a follow-up.
