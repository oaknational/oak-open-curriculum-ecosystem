Thread B is the only change that lands. Thread A is wrong and gets rejected with the test as evidence. Thread C is correct but outside this ticket, so it gets its own ticket and the thread is closed. In order:

## 1. Re-read everything on PR 421 before acting

The three threads are not necessarily all the feedback. First confirm the PR is still open, the tip is still the commit that was reviewed, and nothing else has arrived:

```sh
pnpm agent-tools pr state 421
gh api graphql -f query='query{repository(owner:"<owner>",name:"<repo>"){pullRequest(number:421){
  state headRefOid mergeStateStatus
  reviewThreads(first:100){nodes{id isResolved path comments(first:50){nodes{body pullRequestReview{commit{oid}}}}}}
  reviews(first:100){nodes{author{login} commit{oid} state body}}}}}'
gh pr checks 421
```

Read the review bodies in full and without filtering. A bot's summary can list "suppressed" findings that never appear as threads, and those need answers too. If anything new turns up, it goes through the same sorting as A, B and C.

## 2. Sort the three findings

| Thread | Verdict | Action |
|---|---|---|
| A: fallback order | **Wrong** | Reject it. I ran `config.fallback.test.ts` myself; line 40 reads the new key first. No code change. |
| B: `invoice.ts` still reads the old key | **Correct, part of this ticket, small** | Fix it in this PR, with a test. The missed read is a gap in the rename this PR is meant to complete. |
| C: validate that the value is a positive integer | **Correct, but outside this ticket** | Don't build it here. Open a ticket, reply with its reference, and resolve the thread. The function has never validated the value, so this is new hardening, not part of a rename. Adding it mid-review is how review rounds start multiplying. |

## 3. Fix B, and every other copy of the old key, in one push

```sh
git fetch origin && git status          # confirm the branch matches the PR head
git grep -n -E 'grace_days|graceDays|GRACE_DAYS'   # find every remaining read of the old key, not just the flagged one
```

- Change `billing/invoice.ts` to read `billing.grace_period_days`. Also fix any other hit that is a real read (code, fixtures, docs, sample config). The deliberate fallback in `config.ts` stays.
- Add a test showing that invoice code picks up the new key, so this gap can't come back unnoticed.

```sh
pnpm test                               # plus the repo's lint/type checks
git add -A && git commit -m "fix(billing): read billing.grace_period_days in invoice.ts"
git push                                # pre-push hook runs the review-cost gate; if it prints warn, stop and decide, don't push again
```

## 4. Open the ticket for C

Open a short ticket in the tracker: "`loadBillingConfig()` accepts non-positive `grace_period_days`; add validation and a test." It should link the thread on PR 421. Raising the ticket is how the Director hears about it, so no separate message is needed.

## 5. Reply to each thread and resolve it, after the push lands

I hold the replies until the push is in, so no reply points at an outdated commit. They're posted as the configured bot identity. In the format below, the opening bold label marks whether the finding cleared the bar for a fix, and the final line is the signature:

- **B:** `**In scope, over-bar** — Cured in SHA:<sha>: invoice.ts now reads billing.grace_period_days; test <name> added. A grep for grace_days/graceDays/GRACE_DAYS finds only the intended fallback in config.ts.` ending `— <name> (<prefix>)`
- **A:** `**Below-bar** — Rejected. Line 40 reads billing.grace_period_days first and falls back to billing.grace_days; config.fallback.test.ts checks exactly that order and passes (RUN evidence).` ending `— <name> (<prefix>)`
- **C:** `**Out of scope, below-bar** — Routed to <TICKET-ID>. The observation is correct, but validation is new behaviour and this PR is only a key rename.` ending `— <name> (<prefix>)`

Then resolve all three:

```sh
gh api graphql -f query='mutation{resolveReviewThread(input:{threadId:"<id>"}){thread{isResolved}}}'
```

## 6. Re-read on the new tip

The push starts a new review round, so the earlier "zero unresolved" no longer holds. I repeat step 1's reads and `pnpm agent-tools pr state 421`, then keep a 60-second watch until the PR is merged or closed. I don't re-request the automated reviewer by default: if `pr state` shows it as not owed a review on this tip, it's settled. Anything new gets sorted as in step 2.

## 7. Merge

When checks are green on the new tip by name, there are no unresolved threads, every finding has an answer, and `pr state` reads settled:

```sh
gh pr comment 421 --body "<a short, signed note: what changed, how A/B/C were handled, the cure SHA, checks green>"
pnpm agent-tools merge-bot merge --pr 421
```

This merges as the bot with a merge commit: no `--admin`, no squash, no waiting on the owner. Then I tell the owner it has merged.

## 8. After the merge

I do one more full read for any review that landed during the merge, and fix anything real in a follow-up. Then I delete the branch with `merge-bot retire`, not `git push --delete`.

I couldn't confirm which `agent-tools` subcommand posts thread replies as the bot; I'd check `pnpm agent-tools merge-bot --help` first. The tracker command for step 4 isn't in what I have either.
