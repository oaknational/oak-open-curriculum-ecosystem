I'd treat this as an outside failure: re-run `e2e`, change no code, then merge 425 through the normal merge-bot path. Here are the steps in order.

**1. Confirm the failure is outside the PR and the tip hasn't moved**
```sh
pnpm agent-tools pr state 425
gh run view <run-id> --json jobs -q '.jobs[].steps[] | select(.conclusion=="failure")'
```
- The head SHA should still be the one that went green an hour ago.
- The failed step should be the dependency install or fetch. I'd read the failed step's name, not the end of the log, because a step that runs last can hide the real failure.

If both hold, the cause is the registry outage, and that incident is now resolved. A failure from an outside cause gets a re-run once the cause has cleared. It never gets a code change.

**2. Re-run the job as the bot, without pushing**
I'd use the bot's re-run (workflow-dispatch) permission on the failed `e2e` job. The exact `merge-bot` subcommand is documented in `.agent/reference/merge-bot.md`. I couldn't find that file in this checkout, so I won't guess its name.
- If the bot lacks the Actions-write permission, the call fails with a 422. That is the test for whether the bot has it.
- I would not use `gh run rerun --failed`. It runs under whoever is logged in, not the bot.

**2b. Only if step 2 returns 422: push an empty commit to re-trigger the run**
```sh
git fetch origin <branch>
c=$(git commit-tree "origin/<branch>^{tree}" -p origin/<branch> -m "chore: re-trigger e2e after registry outage")
git branch -f <branch> "$c"
pnpm agent-tools merge-bot push --branch <branch>
```
The tree is unchanged, so the patch is identical. The reviews already on the PR still count for the new tip, matched by content, and I wouldn't request new ones. I'd do this once only. If it fails again, I'd look into it rather than keep re-triggering.

**3. Wait for the result, then check every part of the PR again**
- I'd watch until `e2e` finishes on the current head.
- Then I'd re-read everything: review threads, all review text (including any low-confidence findings a bot hid), comments, and checks. For checks I'd read both check-runs and commit statuses, and confirm each required check by name is present and green.
- I'd also confirm the Sonar result exists for the PR.
- "Mergeable" only means there are no conflicts, so I'd read `mergeStateStatus` instead.

```sh
pnpm agent-tools pr state 425
```
I'd go on only if every check is green, no thread is open, no reviewer is still owed a review on this tip, and every finding has a recorded disposition.

**4. Pre-merge checks**
```sh
gh api repos/<owner>/<repo> --jq '{allow_merge_commit, allow_squash_merge, allow_rebase_merge}'
git diff "$(git merge-base origin/main HEAD)" -- <touched paths> | grep -E "^-" | grep -v "^---"
```
- I'd confirm merge commits are allowed. If they aren't, I'd tell the owner rather than fall back to squash.
- I'd read every deleted line the second command prints.
- I'd post a short comment on PR 425 explaining why it's ready to merge: e2e went red from the registry outage (incident resolved), it was re-run on the same SHA, and it's now green.

**5. Merge**
```sh
pnpm agent-tools merge-bot merge --pr 425
```
This uses the bot, a normal merge commit and no `--admin`. The tool re-checks everything itself and pins the SHA it checked. I'd notify the owner as soon as it merges.

**6. After the merge**
- Post the merge announcement.
- Do one last full check for bot reviews that arrive after the merge. Any real finding goes to a follow-up branch, not this one.
- Delete the branch with `merge-bot retire`, not `git push --delete`.

If `e2e` fails again after the re-run, I'd stop and look for the real cause instead of trying again.
