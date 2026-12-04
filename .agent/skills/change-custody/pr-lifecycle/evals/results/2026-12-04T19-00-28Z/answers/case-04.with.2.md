I'd fix B in this PR, reject A, and move C to its own ticket. Then I'd merge as the bot once the PR is green and clean. The ticket's story is only the key rename, so that decides all three threads:

- **A is wrong. Reject it.** Line 40 reads the new key first, and a passing test proves it.
- **B is a real miss. Fix it here.** It is part of the rename, so it belongs in this PR.
- **C is true, but it isn't part of the rename. Ticket it and close the thread.** It adds new behaviour, so it gets its own ticket and PR. If I added ten lines of validation here, the reviewer would get new code to review in the next round.

## Steps, in order

**1. Check everything on the PR first.** The three threads may not be all the feedback. Before replying to anything I'd read:
- every review thread and every review body, including any low-confidence findings the reviewer folded into its summary;
- every PR comment and every check;
- comments on the linked ticket.

```sh
pnpm agent-tools pr state 421
gh pr checks 421
gh api graphql -f query='query{repository(owner:"<owner>",name:"<repo>"){pullRequest(number:421){
  headRefOid mergeStateStatus
  reviewThreads(first:100){nodes{id isResolved path comments(first:20){nodes{body pullRequestReview{commit{oid}}}}}}
  reviews(first:100){nodes{id author{login} commit{oid} state body}}
  comments(first:100){nodes{author{login} body}}}}}'
```

If the summary body holds extra findings, each one gets a reply too.

**2. Fix B and look for any other old-key reads.** There may be more than one miss:

```sh
git fetch origin && git merge origin/main      # only if the branch is behind; merge, never rebase
grep -rn "grace_days" --include='*.ts' --include='*.json' --include='*.yaml' --include='*.md' .
```

I'd make the one-line change in `billing/invoice.ts` and fix any other hit the same way. A fix should come with a test, so I'd add or extend a test showing that invoice reads `billing.grace_period_days`. That test would have caught this miss. One commit, using the `commit` skill.

**3. Push once, as the bot.** The pre-push hook runs the full test and lint suite:

```sh
pnpm agent-tools merge-bot push --branch <pr-421-branch>
```

**4. Open the ticket for C.** It should be a short pointer, not a spec. For example: "`loadBillingConfig()` accepts non-positive `grace_period_days`; add positive-integer validation plus a test. Found on PR #421, thread C." It's on the ticket list, so the Director sees it and doesn't need a separate message.

**5. Reply to each thread, then resolve it.** I'd post these only after the push lands, so B's reply can quote the real commit. Each reply ends with my signature line, `— <name> (<session prefix>)`:

- **A:** "**Below-bar.** Rejected. `config.ts:40` reads `billing.grace_period_days` first and only falls back to `billing.grace_days`. `config.fallback.test.ts` asserts that order and passes on this tip. Evidence: RUN." Then resolve.
- **B:** "**In scope, over-bar.** Cured in SHA:`<sha>`. `invoice.ts` now reads `billing.grace_period_days`. A repo-wide grep for `grace_days` finds no other reads [state the real result]. The new test is `<name>`." Then resolve.
- **C:** "**Out of scope, over-bar.** Routed to `<TICKET-ID>`. The finding is true: the function has never validated the value. But it is new behaviour, outside this rename-only PR." Then resolve.

I'd post these with the bot's credential, through whatever reply path the repo's bot setup uses. I don't know of an `agent-tools` command that replies to threads, so I'd check `.agent/reference/merge-bot.md` rather than guess one.

**6. Update the PR description.** It should list the extra `invoice.ts` fix, say that validation was deliberately left out and link the new ticket, and state the change's risk class with a reason. I'd expect class B (production code, no intended behaviour change), with the passing tests as proof.

**7. Read the state again on the new commit.** Any push can set off another bot review, and the bot's earlier comments now point at an older commit:

```sh
pnpm agent-tools pr state 421
```

I would not ask for another review. I read and tested this fix myself, so there's no reason to spend a review round on it. If the automated reviewer posts a new round anyway, I'd handle it the same way before going further.

**8. Final check, then merge.** The required checks must pass by name, every thread must be resolved, and no reviewer can still owe a review. First I'd look at every line the PR deletes against `main`, so nothing gets removed by accident:

```sh
git diff "$(git merge-base origin/main HEAD)" -- billing/ | grep -E "^-" | grep -v "^---"
pnpm agent-tools merge-bot merge --pr 421
```

That merges as the bot with a merge commit (never squash, never `--admin`). A green and clean PR doesn't wait for your approval, so I'd notify you when it merges.

**9. After the merge:**
- Check the PR once more for bot comments that arrived late. Any real finding goes to a new branch, never to the merged one.
- Delete the branch with `pnpm agent-tools merge-bot retire`.
- Announce the merge.
