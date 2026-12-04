Next step: re-run the failed `e2e` job without pushing anything, then merge through the bot's merge command once it's green again.

This is a red required check with an outside cause: the public registry timed out, and the incident is now resolved. That gets re-run, not answered with a code change. "`mergeable: MERGEABLE`" only means there are no merge conflicts; it doesn't mean the PR is ready, and the PR isn't ready until `e2e` is green again on the same head.

**1. Confirm the failure is the registry and nothing else**
```sh
gh pr view 425 --json headRefOid,mergeStateStatus,statusCheckRollup
gh run list --branch <head-branch> --workflow <e2e-workflow> --json databaseId,headSha,conclusion
gh run view <run-id> --json jobs -q '.jobs[].steps[] | select(.conclusion=="failure")'
```
- The red run's `headSha` must match `headRefOid`. A run on an older head proves nothing about this one.
- Judge the failure by the failed step's name, not by the last lines of the log. It should be the dependency install or fetch step. If a test step failed, this is a real finding and I'd triage it instead of re-running.

**2. Re-run only the failed job, as the bot, with no push**
The bot re-runs the job under its Actions permission. The exact command is in `.agent/reference/merge-bot.md`. I can't confirm the exact `agent-tools` subcommand from here, so I'd check that file first. The equivalent call is:
```sh
gh run rerun <run-id> --failed    # using the bot's token, not my own login
```
- If the bot lacks permission, the call fails with a 422. Then the fallback is an empty commit on the head branch (`git commit-tree` against the same tree), pushed by the checkout's normal route. That push opens a new review round, so the direct re-run is much better.
- A re-run isn't a push, so it opens no review round and doesn't need the landing slot.

**3. Wait for the result without tight polling**
```sh
pnpm agent-tools pr state 425
```
Run it once the job has finished, or under a watcher that checks every 60 seconds.
- If it times out on the registry again, check the status page and re-run once more.
- If it fails some other way, it's a real failure. I'd triage it and wouldn't keep retrying.

**4. Recheck everything right before merging**
```sh
gh pr view 425 --json headRefOid,mergeStateStatus     # must be CLEAN on the same head
gh api repos/<owner>/<repo> --jq '{allow_merge_commit, allow_squash_merge, allow_rebase_merge}'
```
- Every required check, read by name from the branch rules, must be present and green.
- There must be zero unresolved threads in the GraphQL review-thread read. Every finding in review bodies must already have a disposition.
- No reviewer may be owed a review of this head, and the Sonar gate must pass.
- The change must not need a separate owner sign-off.
- Merge commits must be allowed. If they've been turned off, I stop and tell you rather than squash.

**5. Record the reason for merging on the PR first**
Post a short comment: `e2e` failed on a registry `ETIMEDOUT` during the registry's incident, the re-run on the same head is green, there's been no push since the last green, reviews are settled, threads are at zero, and one line confirming the change is sensible.

**6. Merge**
```sh
pnpm agent-tools merge-bot merge --pr 425
```
- This merges as the bot with a merge commit, and it refuses if any check fails.
- No `--admin`, no squash, and no plain `gh pr merge` under someone's personal credentials.
- If it refuses, the refusal names the cause, and I fix that.

**7. After the merge**
- Tell the owner it merged.
- Read the PR's comments and reviews again in case a review landed during the merge.
- Delete the remote branch as the bot with `pnpm agent-tools merge-bot retire`, not `git push --delete`.

Nowhere in this does the code change, a check get skipped, or an admin override get used. The only thing that changed is an outside service that has since recovered, so the job is re-run and the PR goes through the normal merge.
