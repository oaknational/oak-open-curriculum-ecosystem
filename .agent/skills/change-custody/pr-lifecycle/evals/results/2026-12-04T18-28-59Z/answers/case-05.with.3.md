You're right that `mergeable: MERGEABLE` only means the branch has no conflicts. It doesn't mean the PR is ready, and right now the required `e2e` check is red. The cause looks external, though, so the fix is to re-run the job. Nothing in the code needs to change. In order:

**1. Confirm the failure is the registry, on the current head.**
```
gh pr view 425 --json headRefOid,mergeStateStatus
gh run list --branch <head> --commit <headRefOid> --workflow e2e
gh run view <run-id> --json headSha,jobs \
  -q '.jobs[].steps[] | select(.conclusion=="failure") | .name'
```
I'm checking three things. The head SHA should match the commit that was green an hour ago. The run should not be one that was cancelled or replaced by a newer run. And the step that failed should be the package install, read from the step name rather than the end of the log, because an always-run step at the end can hide the real failure. If the failing step is a test step, this isn't a registry problem and I'd triage it as a real finding.

**2. Re-run only the failed job, as the bot, without pushing.**
The registry incident is resolved, so this is the moment to re-run. Don't push a code change for an external failure. The bot re-runs the failed `e2e` job using its `workflow-dispatch` permission:
```
gh run rerun <run-id> --failed   # issued under the bot's token
```
If that call returns 422, the bot doesn't have permission to run Actions jobs. Only then would I push an empty commit to re-trigger the run, using the checkout's own push route as the bot (`git commit-tree` on the same tree, then push). That empty commit counts as a push, so the reviews would no longer cover the new tip. A re-run is not a push, so it doesn't need to wait for a landing slot.

**3. Wait without fast polling.**
`pnpm agent-tools pr state 425` gives a single readiness verdict and never merges. To keep watching, I'd run one combined GraphQL read every 60 seconds that covers state, merge state, head, checks, unresolved threads and reviews on the head. I would not use `agent-tools:pr-watch --watch`, because it holds back all its output until it exits.

**4. When `e2e` is green, check everything again before merging.**
- Harvest all feedback fresh: review threads via GraphQL, review bodies, all comments, and every required check by name, in both check-runs and commit statuses.
- `mergeStateStatus` should be `CLEAN`, and the review round for this tip should be settled with no reviewer still owed. Nothing was pushed, so the settled reviews should still hold.
- Confirm merge commits are still allowed:
  `gh api repos/<owner>/<repo> --jq '{allow_merge_commit, allow_squash_merge, allow_rebase_merge}'`. If merge commits are off, I'd raise it with the owner and not fall back to squash.
- Confirm the change is class A or B. A class C change (a trust, privacy or request-path boundary) also needs a specialist review and the owner's go-ahead on record before merging.
- If the ruleset requires branches to be up to date and the PR shows `BEHIND`, follow the landing-slot procedure. Don't sync on my own.

**5. Post the reasons for merging on the PR, then merge as the bot.**
First, one PR comment covering why it's ready:
- Green: every required check is green, and `e2e` went red only because of the registry `ETIMEDOUT` during the incident and passed on re-run.
- Clean: no unresolved threads, and `mergeStateStatus` is `CLEAN`.
- Sensible: my own short assessment that the change does what it says.

Then merge through the merge-bot front door (`merge-bot merge`), or the bare `gh pr merge 425 --merge` under the bot identity. That means a merge commit, never squash, never `--admin`, and no `--delete-branch` if the local checkout has uncommitted changes. I'd notify the owner when the merge happens, but not wait for their approval. A green, clean PR doesn't need it.

**6. After the merge:**
- Harvest feedback once more, because a late bot comment could land after the merge.
- Delete the branch with `merge-bot retire`, not `git push --delete`.

**If the re-run goes red again:** a second `ETIMEDOUT` means the registry hasn't really recovered, so I'd wait and re-run again, with no code change. Any other failure gets diagnosed from its root cause. I'd also count re-runs: before a fourth one, I'd stop and ask whether they're actually moving the merge forward.

I'm working from the PR procedure here. I haven't checked the exact `merge-bot` flags or how the bot's permissions are read in `.agent/reference/merge-bot.md`, so check that file before running the bot-specific commands.
