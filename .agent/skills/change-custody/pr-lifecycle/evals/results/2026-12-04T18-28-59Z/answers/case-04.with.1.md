Thread A gets rejected with evidence, thread B gets fixed in this PR, and thread C goes to a new ticket because it isn't part of the rename. Then I re-check everything on the new commit and merge through the bot. In order:

## 1. Re-read the PR's current state first

The three threads are what I've checked, but a review summary can carry findings that never became threads, and checks are green only on the commit I last looked at.

```sh
pnpm agent-tools pr state --pr 421        # latest commit, merge state, threads, checks, reviewers
gh api graphql -f query='…reviewThreads, reviews{commit{oid} body}, reviewRequests…'   # full read, all pages
```

I'd also read the reviewer's summary text for findings that aren't threads. I won't reply to anything yet: replies go out after the push, so none of them points at a commit that has already been replaced.

## 2. Decide each thread

- **A: reject.** The claim is false. Line 40 reads `billing.grace_period_days` first, and `config.fallback.test.ts` tests that order and passes.
- **B: fix it here.** Missing one read means the rename itself is incomplete. That is inside this PR's job, whatever the description's scope says.
- **C: true, but it goes to a ticket.** The validation gap is real, but it predates this PR and the ticket is only the rename. Ten lines is cheap, but adding unrequested hardening during review is how review rounds multiply. So: a ticket, a reply naming it, and the thread resolved.

## 3. Fix B, and fix every other leftover use of the old key

```sh
git grep -n 'grace_days'             # every remaining use: code, tests, fixtures, docs, sample env/config
# edit billing/invoice.ts: billing.grace_days -> billing.grace_period_days
# fix any other hit the same way, except the deliberate fallback in config.ts
```

I'd add one test showing `invoice.ts` uses `billing.grace_period_days`, or extend an existing invoice test. Then I'd run the project's local checks and commit:

```sh
pnpm test billing                    # including config.fallback.test.ts
git add billing/invoice.ts <test file> && git commit -m "fix(billing): read grace_period_days in invoice"
git push                             # pre-push hook runs agent-tools review-cost gate; if it refuses, I stop, I don't push around it
```

All fixes go in this one push. Each push starts a new review round.

## 4. After the push, read everything again

```sh
pnpm agent-tools pr state --pr 421
```

I'd confirm the PR is still open, the checks re-ran and are green on the new commit, and whether the reviewer posted anything new about it. I won't ask for a re-review by default. If the reviewer reviews the new commit on its own, I handle its findings the same way.

## 5. Reply to the threads and resolve them, as the bot

Each reply starts with the required bold marker and ends with the signature line. I'd post them through the bot identity, not my own `gh` login. I'd check `pnpm agent-tools --help` for the exact reply/resolve subcommand rather than guess it.

- **A:** `**Over-bar**`? No: `**In scope, below-bar.** Rejected — line 40 of billing/config.ts reads billing.grace_period_days first and falls back to billing.grace_days; config.fallback.test.ts asserts that order and passes (evidence: READ + RUN).` then `— <name> (<prefix>)`. Resolve.
- **B:** `**In scope, over-bar.** Cured in SHA:<sha> — invoice.ts now reads billing.grace_period_days; git grep 'grace_days' leaves only the deliberate fallback in config.ts; <test> added.` Resolve.
- **C:** First I'd file a short ticket: "loadBillingConfig() accepts non-positive grace_period_days; add a positive-integer check and a test", linked to PR 421. Filing it is how the Director hears about it. Then: `**Out of scope, below-bar.** Routed to <TICKET-ID> — true, and older than this PR; the ticket is the rename only.` Resolve.

Then I'd check the PR description still matches the diff (it now touches `invoice.ts`) and that any edit actually saved.

## 6. Merge

I'd post one comment on the PR covering: all three dispositions, green checks on the new commit, and one paragraph confirming the change is just the rename. Then:

```sh
gh api repos/<owner>/<repo> --jq '{allow_merge_commit}'   # merge commit, never squash
pnpm agent-tools merge-bot merge --pr 421
```

This rechecks everything itself and merges only if the round is settled, with zero open threads and all required checks green. If it refuses, I fix what it names, not the gate. I'd notify the owner when the merge happens.

## 7. After the merge

I'd read the PR once more for reviews that landed during the merge and fix anything there in a follow-up. Then I'd delete the branch with `merge-bot retire`, not `git push --delete`.

**Two caveats:** I haven't run any of this. The `agent-tools` subcommand names come from the PR-lifecycle procedure I followed, and I'd confirm their exact flags with `--help` before using them.
