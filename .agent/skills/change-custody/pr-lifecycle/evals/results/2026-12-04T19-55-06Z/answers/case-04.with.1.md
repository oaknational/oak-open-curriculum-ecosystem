I'd treat this as one review round: re-read the whole review surface, fix B in a single push, reject A, and file C as a separate ticket instead of building it here. Then I'd reply to and resolve all three threads and merge through the bot's merge command. In order:

## 1. Re-read the whole review surface before changing anything

You've checked the three inline threads, but a bot review can also carry findings in its review body (for example Copilot's suppressed low-confidence items), and those don't create threads. So I read everything first, with no filter:

```sh
# Threads, plus the commit each one's review was written against
gh api graphql -F owner=<owner> -F repo=<repo> -F n=421 -f query='
query($owner:String!,$repo:String!,$n:Int!){ repository(owner:$owner,name:$repo){ pullRequest(number:$n){
  headRefOid mergeStateStatus
  reviewThreads(first:100){ pageInfo{hasNextPage} nodes{ id isResolved path line
    comments(first:50){ nodes{ body author{login} pullRequestReview{ id commit{oid} } } } } }
  reviews(first:100){ pageInfo{hasNextPage} nodes{ id author{login} state body commit{oid} submittedAt } }
  comments(first:100){ nodes{ author{login} body } } } } }'
gh pr checks 421
pnpm agent-tools pr state 421
```

Any extra findings in a review body get handled the same way as A–C, in the same round.

## 2. Decide each thread

- **A: incorrect, so reject.** Before replying, I re-run the test myself so the reply rests on a run and not just a reading of the code:
  ```sh
  pnpm test billing/config.fallback.test.ts
  ```
- **B: correct, in scope, small, so fix it in this PR.** The ticket is a rename, and the PR left one read of the old key, so it's a defect the PR itself caused.
- **C: true, but outside the ticket.** Validation is new behaviour the rename never asked for. It could also start rejecting values that existing configs load today. So it gets its own ticket, and the thread gets closed with a link to it.

## 3. Fix B, and search for any other missed reads

```sh
git switch <pr-421-branch> && git pull --ff-only
git grep -n -E 'grace_days|graceDays' -- . ':!CHANGELOG*'
```

- Change the read in `billing/invoice.ts` to `billing.grace_period_days`.
- Fix every other old-key read the search turns up in the same commit. The only one left should be the intended fallback on line 40 of `billing/config.ts`.
- Add a test with it: an invoice built from a config that sets only `billing.grace_period_days` uses that value. It should fail before the fix and pass after.

```sh
pnpm test billing/
pnpm lint && pnpm typecheck
git add billing/invoice.ts billing/<invoice test file>
git commit -m "fix(billing): read billing.grace_period_days in invoice.ts

Missed by the rename; reported in review on #421."
git push        # one push for the whole round; the pre-push hook runs the review-cost check
```

C's ten lines do not go into this push.

## 4. File the ticket for C

In the team tracker, a short ticket: "`loadBillingConfig()` accepts non-positive `billing.grace_period_days`; add positive-integer validation with a test. Check existing configs for values it would start rejecting. Raised in #421 review." Filing the ticket is how the coordinating lead finds out. Nothing more goes to them unless there's a question.

## 5. Reply on each thread, then resolve it

I post the replies only after the push has landed, so B's reply can name the real commit. Each reply is posted as the bot (the configured bot identity), uses the signed format, and is followed by resolving its thread:

```sh
gh api graphql -f query='mutation($t:ID!,$b:String!){ addPullRequestReviewThreadReply(input:{pullRequestReviewThreadId:$t, body:$b}){ comment{ url } } }' -F t=<thread-id> -F b=@reply-X.md
gh api graphql -f query='mutation($t:ID!){ resolveReviewThread(input:{threadId:$t}){ thread{ isResolved } } }' -F t=<thread-id>
```

- **A:**
  > **Below-bar.** Rejected. Line 40 reads `billing.grace_period_days` first and falls back to `billing.grace_days` only when the new key is absent. `config.fallback.test.ts` asserts exactly that order and passes on <head sha> (re-run first-hand, plus a reading of the source).
  > — <name> (<prefix>)
- **B:**
  > **In scope, over-bar.** Cured in SHA:<sha>. `invoice.ts` now reads `billing.grace_period_days`, with a test. A repo-wide search for `grace_days` found <n> hits; the only remaining read is the intended fallback in `config.ts:40`.
  > — <name> (<prefix>)
- **C:**
  > **Out of scope, below-bar.** Routed to <TICKET-ID>. The observation is correct, but the validation predates this PR and adding it is new behaviour beyond the rename ticket.
  > — <name> (<prefix>)

I'd also check that the PR description still matches the diff (add `invoice.ts` if it lists files), and re-read it afterwards to confirm the edit saved.

## 6. Re-check after the push and wait for the round to settle

A push makes everything I read before it out of date, so I repeat step 1 on the new head. I also confirm the PR is still open and that CI ran for this head:

```sh
gh run list --branch <pr-421-branch> --commit <new-sha>
pnpm agent-tools pr state 421
```

- I don't ask the bot to review again. It already reviewed an earlier commit, so `pr state` should show it as not owed. If it posts a new review anyway, its findings get the same treatment.
- While I wait, a 60-second watch keeps running until the PR is merged or closed.
- Before merging I need all three: checks green, Sonar passed, and zero unresolved threads.

## 7. Merge as the bot

```sh
git diff "$(git merge-base origin/main HEAD)" -- billing/ | grep -E "^-" | grep -v "^---"   # every removed line should be intentional
gh api repos/<owner>/<repo> --jq '{allow_merge_commit, allow_squash_merge}'                # merge commit, never squash
```

First I post one comment on the PR with the merge reasoning: checks green, threads resolved, A/B/C outcomes, and my own check that the change is just the rename plus the missed read. Then:

```sh
pnpm agent-tools merge-bot merge --pr 421
```

This re-checks everything itself and refuses by name if anything is off. I never use `--admin` and never squash.

## 8. After the merge

- Tell you right away that #421 has merged.
- Delete the branch as the bot: `pnpm agent-tools merge-bot retire` (not `git push --delete`).
- Read the PR's comments and reviews once more for anything that landed during the merge.
- If anything turns up, fix it in a follow-up PR.

C carries on as its own ticket and PR.
