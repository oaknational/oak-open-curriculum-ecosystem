Nothing in the change is broken. A required check went red because the package registry had an outage, so the answer is to re-run the job now that the outage is over. I won't change any code, I won't touch or skip `e2e`, and I won't use `--admin`. "MERGEABLE" only means there are no merge conflicts. It doesn't mean the pull request is ready to merge. In order:

**1. Read the whole pull request state before acting on the one red check.**
```
pnpm agent-tools pr state 425
gh run list --branch <head-branch> --commit <headRefOid>
gh run view <run-id> --log-failed
```
I'm checking four things:
- The head commit is still the one that was green an hour ago, so this red is on the current head and isn't a cancelled run on an older one.
- `mergeStateStatus` says what GitHub is holding on.
- The first failure in the log really is the `ETIMEDOUT` on the registry fetch, and not something that happened earlier.
- Nothing else has changed. Someone else triggered this re-run, so I also re-read every review thread, review body, comment and check, plus Sonar, without filtering any of them out.

If anything else has changed, I deal with that first.

**2. Confirm the cause has cleared.** The registry's status page shows the incident resolved ten minutes ago, so I can re-run now. I don't need to wait for a timer.

**3. Re-run only the failed `e2e` job, as the bot, without pushing.** I use the bot's `workflow-dispatch` scope, which is the job re-run endpoint (`POST /repos/<o>/<r>/actions/jobs/<job-id>/rerun`), going through the merge-bot route described in `.agent/reference/merge-bot.md`. I'm not certain what that subcommand is called, so I'd read that file rather than guess. I won't use a plain `gh run rerun` under my own login.
- If minting the token fails with 422, the bot doesn't have Actions write. Then I push an empty commit through the checkout's normal route instead: `git commit --allow-empty -m "ci: re-trigger e2e after registry incident"`, then `git push`.
- That push changes nothing in the code, so it doesn't count against the push budget for fixing review comments. Reviews of the previous commit should still count, because the content is identical.

**4. Watch the run.** I'd run one combined GraphQL read of the pull request every 60 seconds, printing only when something changes. I wouldn't use `pr-watch --watch` and I wouldn't poll in a tight loop.
- If it fails again with the same registry timeout, I recheck the registry's status before re-running anything. I won't keep re-running blindly: before a fourth repeat I stop and ask whether re-running is still getting anywhere.
- If it fails for a different reason, that's a real problem, and I diagnose it from its first failure.

**5. When it's green, check everything again before merging.**
- Every required check from the ruleset is present on the head by name and green. I read both check-runs and commit statuses, because some required checks only post a status.
- `mergeStateStatus` (not `mergeable`) shows nothing outstanding.
- There are zero unresolved threads, and every finding has a reply saying what was done with it.
- Every reviewer's review covers the current head, or the reviewer has nothing outstanding.
- The deletion sweep comes back clean: `git diff "$(git merge-base origin/main HEAD)" -- <touched paths> | grep -E "^-" | grep -v "^---"`
- Merge commits are allowed: `gh api repos/<o>/<r> --jq '{allow_merge_commit}'`. If they aren't, I tell you rather than squash.

**6. Put the reasons for merging on the pull request.** Before merging, I post one signed comment as the bot. It says `e2e` went red from the registry's `ETIMEDOUT` during that outage, that it was re-run with no code change and passed, which commit it ran on, and one paragraph confirming the change is green, clean and does what it says.

**7. Merge as the bot.**
```
pnpm agent-tools merge-bot merge --pr 425
```
It uses a merge commit and pins the head that was checked. If it waits out its ten-minute quiet period, that's the tool's own hold.

**8. Afterwards:**
- Tell you it merged, at the moment it merges.
- Delete the remote branch with `merge-bot retire`, not `git push --delete`.
- Re-read all comments and reviews once more, in case a review was still being written when the merge went through.
