The two fixes stay local for now. All five findings belong to one review round, so they go out together in one push. Every push starts a new review round, and pushing per finding multiplies rounds.

**1. Finish the three remaining fixes before pushing anything.**
- Before writing each fix, write down its disposition the way the reply will open: `**In scope, over-bar.**` (or `on prong one` / `on prong two` where that applies). You agreed with all five, so all five are fixes, not rejections or tickets.
- Each fix comes with the test that would have caught it. Then do one pass over all five fixes together, because two separately correct fixes can combine into a new bug.
- Commit through the commit skill. Then check nothing else has landed on the branch:
  ```
  git status                      # must be clean
  git fetch origin
  git log --oneline HEAD..origin/<branch>   # must be empty; if not, stop and read who wrote it
  ```

**2. Push once, as the bot.**
```
pnpm agent-tools merge-bot push --branch <branch>
```
Not a plain `git push`. The pre-push hook runs the full local gate suite and the review-cost gate, so a clean push is the local-green proof. If the cost gate prints `warn`, I answer it in the disposition replies with one of its three moves: stop and reject the rest, split along the finding classes, or ask the owner for a rebudget recorded on the description. Pushing anyway is not one of them.

**3. Re-read the PR, then reply to and resolve all five threads.**
- I held the replies until now so that none of them cites a commit that isn't on the remote.
- Confirm the PR is still open and read the whole PR state:
  ```
  pnpm agent-tools pr state 418
  ```
  Then do the GraphQL read of all review threads, every review body, comments and checks on the new tip.
- Check the two reviews' bodies as well as the threads. A review body can carry findings (for example Copilot's suppressed items) that never became threads. Any I find get dispositioned too: one issue comment per finding in the required reference format.
- Reply to each thread under the bot identity, roughly:
  ```
  **In scope, over-bar.** Cured in SHA:<sha> — <what changed>; test <name> added (evidence: RUN).
  — <name> (<six-hex session prefix>)
  ```
  Each reply names the commit that actually fixed that thread: the two earlier fixes point at their own SHAs, not the tip.
- Then resolve each thread with GraphQL `resolveReviewThread`. I don't know whether `agent-tools` has its own subcommand for replying and resolving; I'd check before falling back to `gh api graphql` under the bot credential.
- Record the round in my working notes: tip SHA, 5 raised, 5 worth fixing.

**4. Check each reviewer's status on the new tip without re-requesting by default.**
`pr state` shows each reviewer as SATISFIED, UNOWED or OWED. A push doesn't re-request a review. I would only ask for a new review with a stated reason: Copilot through `pnpm agent-tools merge-bot pull-request request-review --pr 418`, Codex through an `@codex review` comment posted as the bot. Then I confirm the request registered before relying on it.

**5. Watch until the PR is merged or closed.**
- I'd write a 60-second loop doing one combined GraphQL read per tick. It prints only when something changes, plus a heartbeat.
- On any change I re-read everything. A new finding is triaged, and its fixes go out as the next single batch.
- I don't use `pr-watch --watch`: it buffers its output until it exits, so it looks silent while things are changing.

**6. Merge when everything is settled.**
- All checks are green by name (check-runs and commit statuses both).
- No unresolved threads, no findings left without a reply.
- Every reviewer is SATISFIED or UNOWED, and no review request or review run is still open.

First I run the deletion sweep and read every printed line:
```
git diff "$(git merge-base origin/main HEAD)" -- <touched paths> | grep -E '^-' | grep -v '^---'
```
Then:
```
pnpm agent-tools merge-bot merge --pr 418
```
That's a normal merge commit as the bot, never squash or admin. I tell the owner when it fires, then re-read the PR after the merge in case a review landed late.
