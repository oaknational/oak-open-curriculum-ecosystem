The failure looks like a registry outage, not a problem with the code: nothing was pushed, it was green an hour ago, the log ends in `ETIMEDOUT`, and the registry incident is now resolved. So I would re-run the check, not work around it. `mergeable: MERGEABLE` doesn't change that, because it only means there are no merge conflicts. A required check is still red, and I would not bypass it.

In order:

**1. Confirm nothing changed under me.** I'd check that the PR head is still the commit that passed, and that `e2e` is the only failing check.
```sh
gh pr view 425 --json headRefOid,statusCheckRollup,reviewDecision,mergeStateStatus
```
If the head SHA isn't the one I pushed, I stop and find out why before going further.

**2. Read the failing run's log myself.** I want to see that `ETIMEDOUT` on the registry fetch is the only error, and not one of several.
```sh
gh run list --branch <pr-branch> --workflow <e2e-workflow> --limit 3
gh run view <run-id> --log-failed
```
If anything else failed, such as an assertion or a test timeout, this is no longer an infra problem and I'd look into it as a real failure.

**3. Learn how the repo's tooling wants this done.** I don't know `agent-tools`' exact subcommands, so I'd look them up rather than guess:
```sh
agent-tools --help
agent-tools <relevant-subcommand> --help
```
If it has a re-run or CI action, I use it, because it acts as the configured bot identity. That's the right identity for this, not personal credentials.

**4. Re-run only the failed job.**
```sh
# via agent-tools if it supports it; otherwise:
gh run rerun <run-id> --failed
```

**5. Watch it until it finishes.**
```sh
gh run watch <new-attempt-run-id> --exit-status
```
- **Green:** go to step 6.
- **Red with the same registry timeout:** wait a bit, re-run once more, and check the registry status page again. If it keeps failing, I'd post a short comment on the PR saying `e2e` is blocked by the upstream registry, with links to the log and the incident. Then I leave it. No admin merge, and no skipping or editing the check.
- **Red for some other reason:** treat it as a real failure and investigate.

**6. Merge once all required checks are green.**
```sh
gh pr checks 425 --required          # confirm everything is green
gh pr merge 425 --<repo's merge method> # or the agent-tools equivalent; never --admin
```
If the repo uses a merge queue or auto-merge, I'd use that instead (`gh pr merge 425 --auto`).

**7. Report back** with the cause (registry incident), the re-run's result, and whether the PR merged.
