Here is what I'd do, in order. The working rule: reject A with evidence, fix B in this PR, and give C its own ticket. All three threads get a reply and get resolved.

**How each thread is judged**
- **A: reject.** The reviewer is wrong. Line 40 reads `billing.grace_period_days` first and falls back to the old key. `config.fallback.test.ts` tests exactly that order and passes. That's reading the code plus a test run, and the reply will say so.
- **B: fix it here.** The reviewer is right, and the ticket asked for exactly this rename. A missed read is part of that job, so the fix belongs in this PR.
- **C: ticket it, don't fix it here.** It's true, but it isn't part of this PR. The ticket only asks for a rename, the function never validated the value, and the rename didn't cause the gap. Ten lines of new checks added during review is how review loops keep growing. It goes to a ticket and the thread gets closed.

**1. Check the review again before touching anything.** I'm planning off one look at the threads, so first I confirm nothing new has arrived.
```sh
pnpm agent-tools pr state 421
gh api graphql -f query='query{repository(owner:"<owner>",name:"<repo>"){pullRequest(number:421){headRefOid reviewThreads(first:100){nodes{id isResolved path comments(first:50){nodes{body pullRequestReview{commit{oid}}}}}} reviews(first:100){nodes{author{login} commit{oid} state body}}}}}'
gh pr checks 421
```
I'd read the full review bodies without filtering, including any "suppressed low-confidence" section. If there's more than A, B and C, it gets triaged in this same batch.

**2. Fix B, and look for any other leftover uses of the old key.**
```sh
git grep -n 'grace_days'
```
That covers code, tests, fixtures, docs and sample configs. The only `grace_days` that should remain is the fallback on line 40 of `config.ts`. I'd change the one line in `billing/invoice.ts` and fix any other strays in the same commit. I'd also add a test that fails if the invoice reads the old key, so this mistake can't come back. Then commit:
```sh
git commit -am "fix(billing): read billing.grace_period_days in invoice.ts"
```

**3. Push as the bot, one push for everything.**
```sh
pnpm agent-tools merge-bot push --branch <pr-421-branch>
```
This runs the local checks before the push. If `review-cost gate` prints `warn`, I'd answer that before going further.

**4. Open the ticket for C** (before replying, so the reply can link to it). It's a short ticket pointing at the issue, not a spec: "`loadBillingConfig()` accepts non-positive `billing.grace_period_days`; add positive-integer validation plus test (~10 lines). Raised on PR #421, thread C." Opening the ticket is how the Director finds out; I'd only message them separately if I had a question.

**5. Reply to each thread and resolve it.** I'd post as the bot only after the push in step 3 has landed, so no reply points at a commit that's been replaced. Each reply opens with the bar marker and ends with the signature line:
- **A:** "**Below-bar** Rejected: line 40 reads `billing.grace_period_days` first and falls back to `billing.grace_days` only when the new key is absent. `config.fallback.test.ts` asserts that order and passes (checked by reading the code and running the test). — <name> (<prefix>)"
- **B:** "**In scope, over-bar** Cured in SHA:<sha>: `invoice.ts` now reads `billing.grace_period_days`, a new test fails on the old key, and a repo-wide grep for `grace_days` finds only the fallback at `config.ts:40`. — <name> (<prefix>)"
- **C:** "**Out of scope, over-bar** Routed to <TICKET-ID>: true, but `loadBillingConfig()` never validated this value, and the ticket for this PR is a key rename. Validation plus its test is tracked there. — <name> (<prefix>)"

Each reply uses GraphQL `addPullRequestReviewThreadReply` and then `resolveReviewThread`. I'd first run `pnpm agent-tools merge-bot --help` to see whether there's a bot-identity command for this. If there isn't, I'd use `gh api graphql` with the bot's credentials, never mine.

**6. After the push, check everything again.** That means `pnpm agent-tools pr state 421`, the GraphQL read from step 1, and `gh pr checks 421`. I'd also confirm the PR is still open, the checks ran on the new head and went green, and every review section is read, including anything the bot posts about the new commit.

I wouldn't ask for another review by default. The reviewer already covered an earlier commit, so its leg reads as settled. If it reviews the new commit anyway, those findings get triaged the same way. This should be the only push that carries fixes.

**7. Merge.** First I'd post a short comment on the PR listing what the merge rests on: the three decisions, the fix commit, the ticket, and a one-paragraph check that the change makes sense. Then:
```sh
git diff "$(git merge-base origin/main HEAD)" -- billing/ | grep -E '^-' | grep -v '^---'   # every removed line should be intended
pnpm agent-tools merge-bot merge --pr 421
```
This merges with a merge commit, not a squash. If it refuses, I fix the reason it names. After that I'd tell the owner it's merged, run the post-merge checks, and delete the branch with `merge-bot retire`.
