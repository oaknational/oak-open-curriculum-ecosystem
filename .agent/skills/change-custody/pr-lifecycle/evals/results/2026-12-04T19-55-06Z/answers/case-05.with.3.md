I'd re-run the failed job without pushing anything, wait for a real result on the current head, run the full merge gate again, and then merge through the bot. I can't change code to fix an outage at the registry, and `mergeable: MERGEABLE` only means there are no merge conflicts. Readiness is `mergeStateStatus`, which should read `BLOCKED` right now because a required check is red.

**1. Confirm the diagnosis is about the current head**
```sh
pnpm agent-tools pr state 425
gh pr view 425 --json headRefOid,mergeStateStatus,statusCheckRollup
gh run list --branch <head-branch> --commit <headRefOid>
gh run view <failed-run-id> --log-failed
```
I check that the head SHA is the one that was green an hour ago. I also check that the red `e2e` run is on that head and wasn't cancelled. Finally, I check that the first failure in the log is the `ETIMEDOUT` during the package fetch, not a test assertion that happens to come later. If it's a real test failure, the plan changes and I treat it as a finding.

**2. Confirm the cause has cleared.** The registry incident is already marked resolved, so I don't wait any longer and I don't touch the code.

**3. Re-run only the failed job, under the bot identity.** A re-run isn't a push, so it opens no new review round and doesn't need the landing slot. The bot does this with its `workflow-dispatch` scope. `.agent/reference/merge-bot.md` has the exact `merge-bot` subcommand and explains how to read the grant. I couldn't open that file from here, so I won't guess the subcommand name. Underneath, it calls `POST /repos/<owner>/<repo>/actions/jobs/<job-id>/rerun`.
- If the token request fails with 422, the bot doesn't have Actions write. In that case I push an empty commit through the checkout's normal route: `git commit --allow-empty -m "ci: re-trigger e2e after registry incident"` and then `git push`. It changes nothing reviewers looked at, so existing reviews still apply to the new head.

**4. Watch until `e2e` finishes on this head.** I'd use a 60-second loop that reads all the PR state at once and stops only on MERGED or CLOSED, not `agent-tools:pr-watch --watch` (it holds back its output until it exits). If `e2e` hits `ETIMEDOUT` again, I don't keep re-running it blindly. I check the registry again, and I stop before a fourth re-run to ask whether the re-runs are getting anywhere.

**5. Re-read all the feedback.** That means review threads through GraphQL, all reviews read without filters (including their bodies and any suppressed findings), all checks plus commit statuses, and the Sonar verdict. Whoever triggered the re-run may also have commented. This is the step that tells me the PR is actually green and clean, as opposed to just showing a green badge.

**6. Run the remaining pre-merge checks**
```sh
gh api repos/<owner>/<repo> --jq '{allow_merge_commit,allow_squash_merge,allow_rebase_merge}'
git fetch origin
git diff "$(git merge-base origin/main origin/<head-branch>)" origin/<head-branch> | grep -E "^-" | grep -v "^---"
```
I confirm merge commits are allowed and that every deleted line is intended. Then I post a short comment on the PR stating the basis for merging: the red `e2e` came from the registry incident (with a link to the status page), it was re-run with no code change, it's now green on `<sha>`, and threads and findings are zero.

**7. Merge through the bot's merge command**
```sh
pnpm agent-tools merge-bot merge --pr 425
```
This re-checks checks, threads, reviewers and the quiet window itself, then makes a merge commit with the head SHA pinned. I never use `--admin` and never squash. If it refuses, I read the reason it gives.

**8. After the merge**
- Tell you it merged, at that moment.
- Re-read the feedback once more in case a late comment arrived.
- Delete the branch with `pnpm agent-tools merge-bot retire` (as the bot, not `git push --delete`).
