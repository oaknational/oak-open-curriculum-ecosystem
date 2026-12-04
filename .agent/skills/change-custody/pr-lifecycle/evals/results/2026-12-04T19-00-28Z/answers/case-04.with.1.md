Short version: Thread A is wrong, so I reject it with the evidence. Thread B is right and part of this ticket, so I fix it in this PR. Thread C is right but not part of this ticket, so it gets its own ticket and the thread is closed. Then I merge through the merge bot.

Below, `<branch>` is the PR's branch, `<THREAD_A>` etc. are thread IDs from the first step, and `<seat> (<prefix>)` is my signature.

## 1. Re-read everything on the PR first

The three threads may not be all there is. The reviewer may also have put low-confidence findings in its review summary, and those don't show up as threads.

```sh
pnpm agent-tools pr state 421
gh api graphql -F n=421 -f query='
query($n:Int!){ repository(owner:"<owner>",name:"<repo>"){ pullRequest(number:$n){
  headRefOid mergeStateStatus
  reviewThreads(first:100){ nodes{ id isResolved path line
    comments(first:20){ nodes{ body pullRequestReview{ commit{ oid } } } } } }
  reviews(first:100){ nodes{ id author{login} state body commit{oid} } } } } }'
gh pr checks 421
```

If the summary has any extra findings, I deal with each one in the same round.

## 2. Thread B: fix it in this PR, with a test

Renaming every read is what the ticket asks for, so this fix belongs here. I search the whole repo for the old key, not just the one line the reviewer flagged:

```sh
git fetch origin && git merge origin/main    # only if the branch is behind; merge, never rebase
git grep -nE 'grace_days\b'
```

The only remaining hit should be the deliberate fallback in `billing/config.ts:40`. I change `billing/invoice.ts` to read `billing.grace_period_days`. I also add a test that `invoice.ts` uses the new key, because the existing tests didn't catch this missed read. I commit both together and push once through the bot, which runs the full check suite before pushing:

```sh
git commit -am "fix(billing): read billing.grace_period_days in invoice.ts"
pnpm agent-tools merge-bot push --branch <branch>
```

## 3. Reply to and resolve all three threads after the push lands

I wait for the push so no reply cites a commit that isn't on the PR. Each reply starts with the bar marker and ends with my signature line.

- **A**: "**Rejected.** Line 40 reads `billing.grace_period_days` first and falls back to `billing.grace_days` only when the new key is missing. `config.fallback.test.ts` asserts that order and passes on this head. The finding describes the opposite order. — <seat> (<prefix>)"
- **B**: "**In scope, over-bar.** Cured in SHA:`<sha>`. `invoice.ts` now reads the new key, and a new test covers it. A repo-wide `git grep -nE 'grace_days\b'` leaves only the intended fallback at `config.ts:40`. — <seat> (<prefix>)"
- **C**: Before replying, I open a short ticket in the team's tracker: "`loadBillingConfig()` accepts non-positive `grace_period_days`; add validation plus a test." I don't tag anyone on it. Reply: "**Out of scope, over-bar.** Correct: the function has never validated this value, and this PR doesn't change that. The fix is not part of the rename, so it's in `<TICKET>`. — <seat> (<prefix>)"

The ticket for C is enough to tell the Director; I don't send a separate message.

First I run `pnpm agent-tools merge-bot --help` to see whether the bot has a reply-and-resolve command, and use it if so. If not, I use GraphQL, but only with the bot's token:

```sh
gh api graphql -f query='mutation($t:ID!,$b:String!){addPullRequestReviewThreadReply(input:{pullRequestReviewThreadId:$t,body:$b}){comment{url}}}' -f t=<THREAD_X> -f b="$(cat reply-x.md)"
gh api graphql -f query='mutation($t:ID!){resolveReviewThread(input:{threadId:$t}){thread{isResolved}}}' -f t=<THREAD_X>
```

## 4. Make sure the PR description is still accurate

If it says every read was renamed, it should now name the `invoice.ts` fix. It should also state the sign-off class. I'd call it B: a production code path with no intended change in behaviour, proved by the fallback test. And it should note that validation was left out and point to the ticket.

## 5. Check the PR again after the push

```sh
pnpm agent-tools pr state 421
gh pr checks 421
```

The automated reviewer may run again on the new head, so I re-read in full and deal with anything new. I don't ask for another review: I've read and tested the one-line fix, so there's no reason to spend one.

## 6. Merge

Before merging, I post a short comment on the PR giving the grounds:
- checks green
- zero unresolved threads
- A rejected, B fixed in `<sha>`, C ticketed
- my own read that the change is what it says

Then:

```sh
pnpm agent-tools merge-bot merge --pr 421
```

It re-checks everything, merges with a merge commit (not squash) as the bot, and refuses by name if anything is still open. I tell the owner when it merges.

## 7. After merging

I do one last read of the PR for any late reviewer comments; anything real goes to a follow-up branch. Then I delete the branch as the bot:

```sh
pnpm agent-tools merge-bot retire --branch <branch>
```
