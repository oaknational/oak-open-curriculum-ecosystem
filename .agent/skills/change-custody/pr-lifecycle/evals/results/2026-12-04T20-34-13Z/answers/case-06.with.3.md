I loaded the repo's PR-lifecycle procedure (the after-merge and merge-ready sections). Here is what I would do, in order. The flag spellings I couldn't check are marked; I'd confirm each one with `--help` before running it.

**1. Tell you, and announce the merge on the coordination stream.**
Every merge gets its own announcement. Mine would say that PR 430 merged through the merge bot and that I'm responsible for checking for review feedback after the merge.

**2. Wait for the second reviewer to finish, then do one full read of all feedback.**
Feedback can still arrive after a PR merges, and this reviewer was still running at the merge. I wait until it no longer has an open review request on the PR and no run of it is visible, using one read rather than a tight polling loop:
```
pnpm agent-tools pr state 430
```
Then I read every feedback source once:
- **Inline review threads**, through GraphQL `pullRequest.reviewThreads` (paged past 100). For each, I record whether it's resolved, its file, its comment text, and which commit it reviewed.
- **Reviews and comments**, with no filtering, including full review text and any "suppressed low-confidence findings":
  `gh api --paginate repos/{owner}/{repo}/pulls/430/reviews` and `gh api --paginate repos/{owner}/{repo}/issues/430/comments`
- **Checks:** `gh pr checks 430`.

I'd also check the review that finished before the merge for anything I hadn't dealt with yet.

**3. Handle what that read finds.**
I check each finding against the code that's now on `main`. A real one gets fixed on a new branch from `origin/main`, with its own PR, never on `fix/retry-backoff`. I'd also reply on the original thread pointing to the fix. A finding I reject gets a reply with the evidence. If nothing turns up, I note that the harvest is clean.

**4. Delete the remote branch as the bot, only after proving it's merged.**
```
git fetch origin
git merge-base --is-ancestor origin/fix/retry-backoff origin/main && echo merged
pnpm agent-tools merge-bot retire --branch fix/retry-backoff   # flag spelling unverified
git ls-remote --heads origin fix/retry-backoff                 # must return nothing
```
I would not use `git push --delete`, because that runs under my own login instead of the bot's. If the ancestry check fails, I stop and ask you before deleting anything.

**5. Clean up the local worktree, checking its contents first.**
```
git -C <worktree> status --porcelain          # must be empty
git log origin/main..fix/retry-backoff        # must be empty
git worktree remove <worktree>
git branch -d fix/retry-backoff               # -d refuses unless the branch is merged
```
If either check shows uncommitted or unmerged work, I stop and ask rather than forcing the removal.

**6. Close out.**
- Record any follow-up branch or PR in the tracked plan or thread record, not only on the stream.
- Close my claims on this work.
- Report the open-PR count from `gh pr list --state open --limit 1000 --author <my logins>`.

At that point I'd stop working on PR 430.
