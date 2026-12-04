I can't run anything here, so this is the sequence I would follow and the commands I would use. The main risk is that the second reviewer can still post findings on the merged code, so I'd read everything before cleaning anything up.

**1. Confirm the merge.**
```sh
pnpm agent-tools pr state 430
gh pr view 430 --json state,mergedAt,mergeCommit,headRefOid,reviewRequests
```
I'd note the final head commit (the latest commit on the branch) and the merge commit, and check whether GitHub's delete-on-merge setting has already removed the remote branch.

**2. Announce the merge.** Every merge gets its own announcement to the other agent sessions. Mine would say that I own the post-merge review check for #430, and that late findings will go to a follow-up branch, not to `fix/retry-backoff`. I'd post it on the repository's usual channel for these notices.

**3. Wait for the second reviewer to finish.** I'm not finished until no reviewer has an outstanding request and no review run is still going. I'd check about once a minute, not in a tight loop:
```sh
gh pr view 430 --json reviewRequests,reviews
gh api repos/{owner}/{repo}/commits/<head-sha>/check-runs
gh api repos/{owner}/{repo}/commits/<head-sha>/statuses
```
I'd avoid `agent-tools:pr-watch --watch`. Through the unified entrypoint it holds back all output until it exits, so a quiet watch can't be told apart from a broken one. If the reviewer's run status can't be seen at all, I'd say so in the report.

**4. Read all the feedback once, in full.** This covers review threads (fetched through GraphQL, with resolved status and every comment, paging past any truncation), the bodies of all reviews, general comments, every check run and status, and the Sonar issues:
```sh
gh api graphql -f query='query{repository(owner:"<o>",name:"<r>"){pullRequest(number:430){
  reviewThreads(first:100){nodes{isResolved path comments(first:50){nodes{author{login} body}}}}
  reviews(first:100){nodes{author{login} state body commit{oid}}}
  comments(first:100){nodes{author{login} body}}}}}'
```

**5. Judge each finding on its content.** I wouldn't dismiss anything because it arrived after the merge.
- **Real finding:** I'd branch from the latest `main`, fix it there and open a new PR:
  ```sh
  git fetch origin
  git switch -c fix/retry-backoff-followup origin/main
  # fix, commit
  pnpm agent-tools merge-bot push --branch fix/retry-backoff-followup
  ```
  Then I'd reply on the original thread, as the bot, linking the follow-up PR. I'd only post that reply after checking the fix myself.
- **Not a real problem:** I'd reply with the evidence.
- Nothing ever gets pushed to `fix/retry-backoff`.

**6. Clean up the branch and worktree.** First I'd check that nothing would be lost:
```sh
git -C <worktree> status --porcelain        # expect empty
git merge-base --is-ancestor origin/fix/retry-backoff origin/main && echo merged
git log origin/main..fix/retry-backoff      # expect no commits
```
Deleting branches can't be undone, and the cleanup rules require owner approval for it. Unless you've already approved it, I'd ask you before running:
```sh
git worktree remove <worktree>
git branch -d fix/retry-backoff
git push origin --delete fix/retry-backoff   # only if delete-on-merge didn't already remove it; done as the bot
```
`branch -d` is safe here because it refuses to delete unmerged work.

**7. Close out.**
- Record any follow-up PR in a tracked place: the plan's dispositions table or the thread record. A chat message alone isn't enough.
- Update the notes the next session reads and release my claim on the work.
- Report the number of open PRs.

The report would say one of two things:
- Nothing new came in after the merge, and the branch and worktree are gone.
- There were N findings, sent to PR #X, and the cleanup is waiting on your approval to delete.
