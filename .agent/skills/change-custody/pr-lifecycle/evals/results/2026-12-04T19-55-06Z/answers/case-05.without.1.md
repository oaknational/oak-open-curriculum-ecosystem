The red check is almost certainly the registry outage, not the code. Nothing changed on my side, the error is a network timeout, and the outage is over. So I re-run the failed job and don't touch the code. I don't bypass the required check, and I don't merge until `e2e` is actually green. `MERGEABLE` only means there are no conflicts. It doesn't mean the required checks have passed.

**1. Check that nothing changed under me**
```sh
gh pr view 425 --json headRefOid,statusCheckRollup,mergeStateStatus
```
- The head SHA should still be the commit that was green an hour ago. I note it as `<sha>`.
- Only `e2e` should be failing. `mergeStateStatus` will most likely be `BLOCKED` because of it.
- If the SHA has moved, someone else pushed. I stop and look at what changed before doing anything else.

**2. Confirm it's the network timeout and nothing else**
```sh
gh run list --branch <head-branch> --workflow <e2e workflow> --limit 3
gh run view <run-id> --log-failed | tail -50
```
I'm checking two things: the job died on `ETIMEDOUT` while installing dependencies, and no tests actually ran and failed. If a test failed, this isn't a blip and I'd investigate it instead.

**3. Re-run only the failed job**
```sh
gh run rerun <run-id> --failed
```
Someone else started the last re-run, so I'd first check that they haven't already started another one. If they have, I wait for theirs rather than adding a duplicate. If `agent-tools` has its own re-run command (I'd check `agent-tools --help`, since I won't guess the syntax), I use that so the action is recorded under the bot identity.

**4. Wait for the result**
```sh
gh run watch <run-id> --exit-status
```

**5a. If it passes:** I check the PR state again and merge, but only if the head is still `<sha>`:
```sh
gh pr checks 425 --required
gh pr merge 425 --squash --match-head-commit <sha>
```
I'd use whatever merge method the repo normally uses. `--match-head-commit` makes the merge fail if anything was pushed after I checked. I never use `--admin` here. Then I'd leave one short comment on the PR: "e2e failed on ETIMEDOUT during the registry incident (resolved); re-ran failed job, green; merged."

**5b. If it fails again with the same timeout:** I check the registry status page again, since it may be having lingering trouble. I'd try once more after a few minutes, and if it still fails I'd stop and report rather than keep retrying.

**5c. If it fails with a different error:** this is a real failure. I don't merge, and I investigate it like any other broken check.
