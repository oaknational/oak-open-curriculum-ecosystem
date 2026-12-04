Here's the order I'd follow, and the main thing it changes. I wouldn't push the two fixes I've already committed on their own. The skill says all of a round's findings go out in one push, because every push starts a new review round. The three remaining fixes join them first, and I hold every thread reply until that push is on the remote.

## 1. Before writing the last three fixes

- **Record round 1 in my working notes:** the commit SHA the reviews were bound to, 5 findings raised, and how many clear the bar for a fix. If all five clear it, the count is 5.
- **Read the PR description's Scope section** for the declared number of fix pushes (`budget — N`). This push uses one of them.
- **Write down each finding's call before fixing it:** whether it's in scope, and whether it's over the bar and on which prong. The skill requires that to be stated before the fix, not afterwards.

## 2. Fix the remaining three locally

- Fix each one at its source. Each fix includes the test that would have caught the finding.
- If a finding is one case of a wider pattern, fix the whole pattern: grep for every other place with the same shape, not just the line the reviewer flagged.
- Check all five fixes together, since two correct fixes can still combine into a new bug. Then run the local gates.
- Commit, using the `commit` skill's conventions.

## 3. One push

```sh
git fetch origin
git log --oneline HEAD..origin/<branch>    # anyone else pushed? if so, stop and read authorship before anything else
gh pr view 418 --json state,headRefOid     # confirm still OPEN; a push to a merged PR's branch silently misses main
git push origin HEAD
```

The pre-push hook runs `agent-tools review-cost gate`:
- If it prints `warn`, I answer it once in the round's disposition. The options are: stop and reject the rest, split the PR, or rebudget with a line in `.agent/state/collaboration/review-rebudgets.md`. Pushing anyway isn't one of them.
- If it reports the budget exhausted, I write that line before pushing.

## 4. Re-read everything on the new tip

- **Review threads:** a GraphQL read of `reviewThreads(first:100)` with `isResolved`, `path`, comment bodies and `comments.nodes[0].pullRequestReview.commit.oid`.
- **Reviews and comments:** all of them, unfiltered, with full bodies and each review's `commit.oid`. This includes Copilot's "suppressed low-confidence" block, which has no thread but still contains findings.
- **Checks:** `gh pr checks 418`, plus `gh run list --branch <branch> --commit <newsha>` to confirm runs exist for this head.
- **Sonar:** the quality gate status for the PR.

## 5. Reply to and resolve each of the five threads

Each reply goes out under the bot identity, in the format the tally reads:

```
**In scope, over-bar on prong one.** Cured in SHA:<sha> — <what changed, where, and the test that now covers it>. Evidence: RUN.
— <name> (<six-hex session prefix>)
```

- If a fix landed in a different file from the line the thread is anchored to, the reply names the actual location.
- I resolve each thread only after its reply is posted. That's the `resolveReviewThread` mutation, or the bot tool's equivalent; I'd check `pnpm agent-tools merge-bot --help` for a reply/resolve subcommand first.
- If step 4 turned up findings that exist only in a review body, they get one issue comment with one line per finding, each starting with `head SHA:<sha> · review <id> · <path>:<line> · <item> ·`.

## 6. Check the reviewers and watch

```sh
pnpm agent-tools pr state 418
```

- I don't re-request Copilot or send `@codex review` by default. A reviewer that has already reviewed an earlier commit doesn't owe a new review unless asked, and I'd only ask with a stated reason.
- Then I start a watch: one compound GraphQL read every 60 seconds that prints only when something changes, with a heartbeat. It ends only on MERGED or CLOSED. I wouldn't use `agent-tools:pr-watch --watch`, because it buffers its output.
- Any new finding gets the same treatment: triage it, and if it needs a fix, batch it into the next push within the budget.

## 7. Merge once the round has settled

- Post a landing-premises comment: the round tally, and one signed paragraph confirming the change is what it says, is safe, and belongs on this base.
- Run the deletion sweep and read every line it prints, since each one is either an intended deletion or a silent revert:
  `git diff "$(git merge-base origin/main HEAD)" -- <touched paths> | grep -E '^-' | grep -v '^---'`
- Confirm merge commits are allowed:
  `gh api repos/<owner>/<repo> --jq '{allow_merge_commit}'`
- Merge as the bot: `pnpm agent-tools merge-bot merge --pr 418`. It recomputes the gate itself and won't merge unless the round has settled.
- **Tell you the moment it merges.**
- Delete the branch with `merge-bot retire`, not `git push --delete`.
- Read the PR once more after the merge for any review that landed in the gap.
