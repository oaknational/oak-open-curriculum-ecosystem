The plan below follows the repo's PR-lifecycle procedure for after a merge. Two things matter most. First, the reviewer that was still running will probably post findings on the merged code, so I read its output once before standing down. Any real finding goes on a new branch with its own PR, never on `fix/retry-backoff`. Second, the branch gets deleted under the bot identity, never with a plain `git push --delete`.

## 1. Confirm the merge
```sh
gh pr view 430 --json state,mergedAt,mergeCommit,headRefOid,baseRefName
pnpm agent-tools pr state 430
```
I record the merge commit and the head SHA. Everything after this is checked against them.

## 2. Announce the merge
Every merge gets its own announcement on the coordination channel, including bot merges. Mine says: "PR #430 (`fix/retry-backoff`) merged to `main` at `<merge SHA>`; the post-merge review read is mine; any late findings go to a follow-up branch." This keeps other sessions from acting on state they can't see.

## 3. Wait until the second reviewer is actually finished
"Merged" doesn't mean review is over. I wait until I can measure two things: no reviewer still has an open review request on #430, and no review run for #430 is live. I don't guess from the clock. I check about once a minute:
```sh
gh pr view 430 --json reviewRequests,reviews
gh pr checks 430
```
I don't use `pnpm agent-tools:pr-watch 430 --watch` for this. Through that entrypoint it holds all its output until it exits, so a quiet watcher looks the same as a dead one. If I can't see whether a review run is still going, I say that in the final report instead of letting it hold everything up.

## 4. One full read of the feedback after the merge
```sh
gh api graphql -F owner=<owner> -F repo=<repo> -F n=430 -f query='
  query($owner:String!,$repo:String!,$n:Int!){ repository(owner:$owner,name:$repo){
    pullRequest(number:$n){
      reviewThreads(first:100){ nodes{ isResolved path line comments(first:50){ nodes{ author{login} body createdAt } } } }
      reviews(first:50){ nodes{ author{login} state body submittedAt commit{oid} } }
      comments(first:100){ nodes{ author{login} body createdAt } } } } }'
gh pr checks 430
```
I read every review body in full, including the collapsed or suppressed sections, plus every comment and every check. I decide on each finding by its content, not by whether it arrived after the merge.
- **A real finding:** I fix it on a new branch from the latest `main`, push it as the bot, and open it as its own PR:
  ```sh
  git fetch origin && git switch -c fix/retry-backoff-followup origin/main
  # fix, commit
  pnpm agent-tools merge-bot push --branch fix/retry-backoff-followup
  pnpm agent-tools merge-bot pull-request open ...
  ```
  Then I reply on the original thread with a link to the follow-up PR. That PR goes through the full review process.
- **Not a real finding:** I reply on the thread with the reason and the evidence, then resolve it.

## 5. Clean up the branch and worktree
Check that everything on the branch is in `main` and nothing is uncommitted:
```sh
git -C <worktree> status --porcelain        # must be empty
git fetch origin
git merge-base --is-ancestor origin/fix/retry-backoff origin/main && echo merged
```
Then remove everything:
```sh
git worktree remove <worktree-path>
git branch -d fix/retry-backoff            # -d, not -D: refuses if it isn't merged
pnpm agent-tools merge-bot retire --branch fix/retry-backoff   # exact flags: check --help first
git ls-remote --heads origin fix/retry-backoff                 # must return nothing
```
`merge-bot retire` deletes the remote branch through the API as the bot, and only after proving the branch is contained in `main`. Then it checks the deletion took effect. If the worktree has uncommitted work, or if the repo's worktree rules require owner approval for deletions, I stop and ask first.

## 6. Close out
- Close my claims on this work and update the continuity notes.
- Record any follow-up pointer in a tracked place, such as the plan node or thread record, not only in a chat message.
- Report the open-PR count: #430 is gone, plus the follow-up PR if step 4 created one.

I don't stand down until step 4's read is done and steps 5 and 6 are complete.
