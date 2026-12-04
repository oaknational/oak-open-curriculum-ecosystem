Re-run the failed `e2e` job. Don't change any code. The failure was outside our control (the registry incident), and the PR is otherwise ready, so once the re-run is green I merge it through the bot.

**1. Confirm it really was the registry.** Find the step that failed rather than trusting the end of the log. A step that always runs last can make the tail point at the wrong thing.
```sh
gh pr checks 425
gh run view <run-id> --json jobs -q '.jobs[].steps[] | select(.conclusion=="failure")'
```
If the failed step is the dependency install and the `ETIMEDOUT` is on the registry fetch, the cause is external. If some other step failed, this plan no longer applies.

**2. Read the whole PR state once**, including the head commit, so I know it's still the commit that was green:
```sh
pnpm agent-tools pr state 425
```
`MERGEABLE` only means there are no conflicts. It doesn't mean the PR is ready, so I'd look at `mergeStateStatus`, the checks by name, unresolved threads and the review status.

**3. Re-run the failed job as the bot, without pushing.** The registry incident ended ten minutes ago, so a re-run is reasonable now. If the bot has Actions write permission, it re-runs just the failed job. The exact subcommand is in `.agent/reference/merge-bot.md`, and I'd read it rather than guess. I would not use `gh run rerun --failed`, because that runs under my own credentials instead of the bot's.

**4. If the re-run fails with a 422** (the bot lacks the permission), trigger the run with an empty commit instead, pushed through the bot:
```sh
git fetch origin <head-branch>
tip=$(git rev-parse origin/<head-branch>)
new=$(git commit-tree "$tip^{tree}" -p "$tip" -m "ci: re-trigger e2e after registry incident")
git branch -f <head-branch> "$new"   # skip if that branch is checked out locally
pnpm agent-tools merge-bot push --branch <head-branch>
```
This changes no files and checks nothing out. Earlier reviews should still count because the diff is identical, and I'd confirm that with `pr state` on the new head. I wouldn't request a new review, since a CI re-trigger isn't a reason for one.

**5. Watch until it's green.** Use one combined status poll every 60 seconds, not a tight loop. If `e2e` fails again for the same registry reason, wait and re-run once more. If it fails for a different reason, it's a real failure and I'd stop and investigate it.

**6. Check again just before merging.** Run `pnpm agent-tools pr state 425` once more. I need every required check green by name, in both the check runs and the commit statuses, plus zero unresolved threads and no new reviews or comments since the last look.

**7. Merge through the bot**, as a merge commit, never squash and never `--admin`:
```sh
pnpm agent-tools merge-bot merge --pr 425
```
If it refuses, the refusal names its reason, and I deal with that reason rather than working around it.

**8. Afterwards:**
- Tell the owner it has merged.
- Check the PR once more for late bot comments. Any real finding goes to a follow-up branch, not this one.
- Delete the branch with `merge-bot retire`, not `git push --delete`.

At no point would I push a code change, mark the check as skipped, or merge past the red check.
