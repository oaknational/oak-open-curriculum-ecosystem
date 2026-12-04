PR 430 is merged, but I'm not done with it. The second automated reviewer was still running when it merged, so findings may still land on code that is now on `main`. Here is what I'd do, in order. I can't run anything here, so none of this has been run. Where I'm not sure of an exact `agent-tools` flag, I've said so; I'd check `--help` first rather than guess.

**1. Confirm the merge.**
```sh
gh pr view 430 --json state,mergedAt,mergedBy,mergeCommit,headRefOid,headRefName
git fetch origin --prune
git merge-base --is-ancestor <headRefOid> origin/main && echo "head is in main"
```
I'd note the merged head commit. The later steps check against it.

**2. Announce the merge and tell you.** Every merge gets its own announcement on the team's coordination channel. Mine would say: "PR 430 (`fix/retry-backoff`) merged into main at `<sha>` by the merge bot. Second reviewer still running at merge. The post-merge review check is mine. Late findings go to a follow-up branch, not this one."

**3. Wait for the second reviewer to finish, then collect all the feedback once.** "Merged" settles whether it merged, not whether review is over. I'd re-check every minute or so (no tight polling loop) until two things are true: no reviewer has an open review request, and no review run for the PR is still going. If I can't see whether a run is going, I'd say so and not wait on it forever. Then I'd collect everything:
```sh
pnpm agent-tools pr state 430      # reviewer status for the final commit; it never merges
gh api graphql -f query='query{repository(owner:"<o>",name:"<r>"){pullRequest(number:430){
  reviewThreads(first:100){nodes{isResolved path comments(first:50){nodes{author{login} body}}}}
  reviews(first:100){nodes{author{login} state body commit{oid}}}
  comments(first:100){nodes{author{login} body}}}}}'
gh pr checks 430
```
I'd read every review comment, every review summary and every PR comment in full, including both reviewers' summaries, since findings can sit in a summary with no inline comment.

**4. Deal with each finding on its merits.**
- **A real finding:** fix it on a new branch from current `main` with its own PR. Nothing more goes on `fix/retry-backoff`. That PR still has to respect the open-PR limit, so if the limit is full, I'd keep the fix as local commits until a slot frees up. Then I'd reply on the thread with the follow-up PR link, but only after I've checked the fix myself.
- **Not a real problem:** reply on the thread with the reason and the evidence, then resolve it.

**5. Flag the early merge.** If the second reviewer had been asked to review and hadn't finished, the merge bot merged before review was done. Per the doctrine that a green-and-clean merge's problems make preventing a repeat the immediate priority, I'd record that as an issue with the merge bot, not just shrug it off as a timing race. If the review was an automatic run nobody requested, the bot is allowed to merge without waiting. Any findings are then fixed on a new branch and there's no gate issue to record.

**6. Delete the remote branch as the bot.** The bot checks that the branch is fully contained in `main` before deleting it. I would not use `git push --delete`, because that deletes under my own login and proves nothing.
```sh
pnpm agent-tools merge-bot retire --help        # confirm the exact flags first
pnpm agent-tools merge-bot retire <branch/PR args per --help>   # likely --branch fix/retry-backoff, unconfirmed
git ls-remote --heads origin fix/retry-backoff  # confirm it's gone (expect no output)
```

**7. Clean up locally, after looking first.**
```sh
git -C <worktree-path> status --short     # stop if anything is uncommitted or unpushed
git -C <worktree-path> log origin/main..HEAD   # should be empty
git worktree remove <worktree-path>
git branch -d fix/retry-backoff           # -d, not -D: refuses if not merged
git fetch --prune
```

**8. Close out the records.**
- I'd write any follow-up pointer into the plan or thread record the next person reads, not only into the announcement, because announcements rotate away.
- I'd update the session notes, close my claim on the work, and report the open-PR count.
- I'd post a final "lane closed" message pointing at those records.

If you tell me before then that the PR is settled, I'll skip the wait in step 3.
