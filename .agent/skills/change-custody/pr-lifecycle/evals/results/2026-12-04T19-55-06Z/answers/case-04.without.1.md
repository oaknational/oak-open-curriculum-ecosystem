The ticket only asks for the rename. So I fix B, which is part of the rename. I reply to A with the evidence that it's wrong, and I decline C on this PR because it's new behavior.

**1. Check the `agent-tools` syntax.** I don't know its exact subcommands, so I check them before using it rather than guess.
```sh
agent-tools --help
agent-tools pr --help        # or whatever subcommand handles PR threads
```
Below, `<thread-A>` and similar stand for the real thread IDs it returns.

**2. Get the PR branch up to date.**
```sh
git fetch origin
git switch <pr-421-branch>
git pull --ff-only
```

**3. Find every leftover read of the old key, not just the one in B.** A reviewer catching one miss means there could be others.
```sh
git grep -n "grace_days" -- . ':!*.md'
```
I expect two hits: the deliberate fallback on line 40 of `billing/config.ts` and the read in `billing/invoice.ts`. If anything else turns up (fixtures, docs, other reads), I fix that too, because it's still the rename.

**4. Fix B.** In `billing/invoice.ts`, I change the one read from `billing.grace_days` to `billing.grace_period_days`. If config is already loaded through `loadBillingConfig()`, I read it from there so the fallback applies in this file too.

**5. Test locally.**
```sh
npm test -- config.fallback.test.ts
npm test
npm run lint && npm run typecheck   # whatever the repo's checks are
```

**6. Commit and push.**
```sh
git add billing/invoice.ts
git commit -m "Rename billing.grace_days read in invoice.ts to billing.grace_period_days"
git push
```
Then I wait for the checks to go green again.

**7. Reply to the threads using the bot identity.**

- **Thread B:** reply, then resolve.
  ```sh
  agent-tools pr reply 421 --thread <thread-B> --body "Fixed in <sha>: invoice.ts now reads billing.grace_period_days. I grepped the repo and the only remaining grace_days reference is the intended fallback in config.ts."
  agent-tools pr resolve 421 --thread <thread-B>
  ```
- **Thread A:** reply with the evidence. I leave it open so a human can confirm, since I'm disagreeing with the reviewer.
  ```sh
  agent-tools pr reply 421 --thread <thread-A> --body "I don't think this is right. Line 40 reads billing.grace_period_days first and only falls back to billing.grace_days if it's missing. config.fallback.test.ts checks exactly this order and passes."
  ```
- **Thread C:** decline here and leave it open.
  ```sh
  agent-tools pr reply 421 --thread <thread-C> --body "Agreed, loadBillingConfig() has never validated this value. But adding validation changes behavior and is outside this PR's ticket, which is only the rename. I'd suggest a separate ticket so the change gets its own review and its own place in the history."
  ```

**8. Ask you about C.** I won't open a ticket or a second PR without your go-ahead. I'd suggest one: "loadBillingConfig() accepts non-positive grace_period_days; validate it's a positive integer and add a test." It's about ten lines. Note that rejecting values that used to be accepted could break existing configs, which is one more reason to review it separately. Do you want me to file it?

**9. Final check.** I make sure the checks are green on the new commit and that only A (waiting on a human) and C (deferred) are still open. Then the PR is ready for human review.
