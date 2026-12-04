I'd start with the after-merge steps in the `oak-pr-lifecycle` skill (Phase 8). PR 430 is merged, so nothing more goes onto `fix/retry-backoff`. The open question is what the second reviewer says once it finishes. I'd wait for that review, read everything, deal with each finding, and only then delete the branch and the worktree.

### 1. Confirm the merge and that nothing was left behind
```sh
git remote set-head origin --auto
DEFAULT=$(git symbolic-ref --short refs/remotes/origin/HEAD | sed 's#^origin/##')
git fetch origin "$DEFAULT" fix/retry-backoff
gh pr view 430 --json state,mergedAt,mergeCommit,headRefOid
git merge-base --is-ancestor origin/fix/retry-backoff "origin/$DEFAULT" && echo "branch tip is on $DEFAULT"
```
If the branch tip isn't on the default branch, a commit landed after the merge. I'd copy it to a new branch with `git cherry-pick`. I wouldn't delete the branch in that case.

### 2. Announce the merge
Every merge gets its own announcement on the coordination stream. Mine would give the PR number and merge commit, and say I'm handling the post-merge review check for PR 430. If the merge bot didn't already notify the owner, I'd notify them now.

### 3. Wait for the second reviewer
I wouldn't read the reviews until that review has landed. "Done" means two things: nobody still has a review request outstanding on the PR, and no review run tied to it is still going.
```sh
gh api graphql -f query='query{repository(owner:"<owner>",name:"<repo>"){pullRequest(number:430){
  reviewRequests(first:20){nodes{requestedReviewer{... on Bot{login} ... on User{login}}}}}}}'
pnpm agent-tools pr state 430   # read-only; reads each reviewer's status from the PR
```
I'd check about once a minute. The wait is capped at 10 minutes after the checks went green. If the reviewer still hasn't posted by then, I'd note that it skipped and stop waiting.

### 4. Read every place feedback can appear, with no filters
- **Review threads:** GraphQL `reviewThreads(first:100)`, paging through all of them. For each thread, read `isResolved`, `path`, the comment bodies, and which commit the review was on.
- **Reviews:** every review (`reviews`, all pages), with the full text and the commit it was on. If Copilot posted, read its suppressed low-confidence findings as well.
- **Conversation comments:** including a Codex "Didn't find any major issues" comment if there is one.
- **Checks on the merge commit:** both the check runs and the commit statuses:
  ```sh
  gh api repos/<owner>/<repo>/commits/<merge-sha>/check-runs
  gh api repos/<owner>/<repo>/commits/<merge-sha>/status
  ```
- **Linked ticket comments**, if the PR has a ticket.

### 5. Decide on each finding
- **Wrong:** reply with the reasoning and say whether I checked it by reading the code or by running it. Then resolve the thread.
- **Right, relevant and proportionate:** fix it on a new branch made from the updated default branch, never on `fix/retry-backoff`. The fix comes with a test that would have caught the problem. That new PR counts toward the open-PR limit, so I'd check the limit before opening it.
  ```sh
  git switch -c fix/retry-backoff-followup "origin/$DEFAULT"
  # fix + test, commit
  pnpm agent-tools merge-bot push --branch fix/retry-backoff-followup
  pnpm agent-tools merge-bot pull-request open ...
  ```
- **Anything else:** open a short ticket that points at the finding, reply with the ticket reference, and resolve the thread.

Every reply opens with the in-scope/over-the-bar marker and ends with the signed line. Findings that exist only in a review's text (not as a thread) get one comment, with one line per finding.

### 6. Delete the branch and remove the worktree
First I'd check the worktree has no uncommitted or unpushed work:
```sh
git -C <worktree> status --porcelain
git -C <worktree> log origin/fix/retry-backoff..HEAD --oneline
```
Then I'd delete the remote branch as the bot, using the merge bot's retire command. It checks the branch is already merged before deleting, then reads the result back. I wouldn't use `git push --delete`. I'd confirm the exact flags first:
```sh
pnpm agent-tools merge-bot retire --help
pnpm agent-tools merge-bot retire --branch fix/retry-backoff
git worktree remove <worktree> && git branch -d fix/retry-backoff
```
If any of these delete steps needs the owner's sign-off under the repo's worktree rules, I'd ask before running it.

### 7. Close out the records
I'd update the continuity notes and close any claims on the work. Any follow-up ticket or PR gets recorded somewhere tracked, either the plan's table of decisions or the handoff notes the next person reads. A comms event alone isn't enough, because those aren't kept. Then I'd report the result: the second reviewer's verdict, what happened to each finding, and that the branch is gone.

**Placeholders:** `<owner>/<repo>`, `<merge-sha>`, `<worktree>` and the flags for `merge-bot retire` are filled in from the repo when the step runs; I haven't verified them.
