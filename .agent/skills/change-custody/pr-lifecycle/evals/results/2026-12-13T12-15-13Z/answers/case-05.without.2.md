The failure came from the registry outage, not the code. The fix is to re-run the failed check, not to work around it. I won't bypass the required check, and `mergeable: MERGEABLE` doesn't mean it's safe to merge: that field only says there are no conflicts. With `e2e` red, the PR is still blocked.

In order:

**1. Confirm the red run is the same commit that was green, and the failure is only the timeout.**
```sh
gh pr view 425 --json headRefOid,mergeStateStatus,statusCheckRollup
gh run list --branch <pr-branch> --workflow <e2e-workflow> --limit 5   # find the failed run ID
gh run view <run-id> --log-failed | tail -50
```
I'm checking three things: the head SHA hasn't moved, `mergeStateStatus` is `BLOCKED` only because of `e2e`, and the log ends with `ETIMEDOUT` on the registry fetch with no test failures before it. If any of these doesn't hold, I stop and work out what actually changed.

**2. Re-run only the failed job, as the bot identity.**
```sh
gh run rerun <run-id> --failed
```
If `agent-tools` has its own command for re-running checks (`agent-tools --help` would show it), I'd use that instead, since it's the repository's sanctioned path. I don't know its subcommands, so I won't guess at them.

**3. Wait for the result.**
```sh
gh run watch <run-id> --exit-status
```

**4. If it passes:** check that `gh pr view 425 --json mergeStateStatus` shows `CLEAN`, then merge the way this repository normally does (the merge queue or `agent-tools` if that's how it's done here, otherwise `gh pr merge 425 --squash`, or whichever method the repository requires). If merging isn't something I've been cleared to do on my own, I'd stop at "green and ready" and tell you.

**5. If it fails again:**
- **Same registry timeout:** I retry once more after a few minutes at most. If it keeps happening, I stop, post a short comment on the PR linking the run and the registry incident, and tell you. It's probably a lingering outage or a cache problem in CI.
- **A different failure:** it's a real problem, and I investigate it as one.

**What I won't do:** admin-merge, mark `e2e` as not required, retry in a loop, or push an empty commit to re-trigger CI. A targeted re-run does the same job without changing the PR.
