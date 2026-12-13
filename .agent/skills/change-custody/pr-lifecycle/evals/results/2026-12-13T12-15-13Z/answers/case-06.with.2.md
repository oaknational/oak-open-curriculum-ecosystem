Here's the order I'd follow, with commands. It comes from the repository's PR-lifecycle procedure, mainly the after-merge phase. Merging doesn't end the job: the reviewer that was still running will post its findings on the merged code, so one more full read of the PR comes before cleanup.

**1. Tell the owner and the fleet now, before anything else**
- If nobody has told the owner yet, I'd send one line: "PR 430 (`fix/retry-backoff`) merged to `main` at <time> through the merge bot. One reviewer was still running at the merge; I'm doing the post-merge review read and will report any findings."
- I'd post a merge notice on the coordination stream that names me as the owner of PR 430's post-merge read. Every merge gets one.

**2. Confirm the merge first-hand**
```sh
gh pr view 430 --json state,mergedAt,mergeCommit,headRefOid,baseRefName
git fetch origin
git merge-base --is-ancestor origin/fix/retry-backoff origin/main && echo ancestor
```
I need `state: MERGED`, a merge commit (not a squash), and the branch tip proven to be an ancestor of `main`. That proof is what lets me delete the branch later without asking.

**3. Read everything on the PR one last time**
```sh
pnpm agent-tools pr state 430
```
- Then the full read: every review thread through GraphQL, every review's body (not just its threads), every conversation comment and every check on the merged tip.
- I wait until no reviewer has an outstanding request and no live review run shows for the PR. The wait is bounded by the 10-minute timeout after checks went green, so I don't wait forever on a silent reviewer.
- If I can't read the run list, I say so in the result instead of treating it as silence.
- I wait with a 60-second polling loop that only prints when something changes. I would not use `pr-watch --watch`, which buffers its output and can't be watched live.

**4. Handle each finding the late reviewer posts**
- I check each finding against the code on `main`.
- A real finding gets fixed on a **new branch cut from `origin/main`**, with its own PR, never on `fix/retry-backoff`:
  ```sh
  git fetch origin && git switch -c fix/retry-backoff-followup origin/main
  ```
  That PR waits if the open-PR limit is full.
- Each thread gets a reply giving its disposition: "fixed in #NNN" or "not a defect because …". I only post a reply after I've verified what it says.
- If the run was visible to the merge bot when it merged, the bot should have refused. That's a merge-gate defect, and I'd record it as one rather than accept it as the normal timing risk.

**5. Clean up: worktree first, then the branch**
```sh
git worktree list
git -C <worktree-path> status --porcelain   # must be empty; anything unpushed gets examined first
git worktree remove <worktree-path>
pnpm agent-tools merge-bot retire --help    # confirm the flag form first
pnpm agent-tools merge-bot retire --branch fix/retry-backoff
git ls-remote --heads origin fix/retry-backoff   # read-back: must print nothing
```
- `retire` deletes the remote branch as the bot, only after checking the tip is already in `main`, and deletes the local branch too. It refuses while a worktree still holds the branch, which is why the worktree goes first.
- I'd never use `git push --delete`, which deletes under my own sign-in and proves nothing about the branch.

**6. Close out**
- I'd update the continuity notes and close any claims on the work.
- Any follow-up pointer goes somewhere tracked (the plan node or thread record), not only the stream message.
- Last, I report to the owner: the post-merge read is done, what the late reviewer found and where each finding went, the branch is deleted and confirmed gone, and the current open-PR count.
