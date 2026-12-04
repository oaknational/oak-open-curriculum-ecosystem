I'm not going to follow the handoff note as written. The repository's PR procedure says changes from `main` are always **merged** into a branch, never rebased, even when a handoff or plan says otherwise. A rebase would also rewrite three commits that are already pushed. Pushes go through `agent-tools merge-bot push` (the bot identity), never a plain `git push` and never a force-push. So the plan is: sync `main` with a merge, push as the bot, then open the PR. Here are the steps in order.

### 1. Check the branch before touching it
```sh
git fetch origin
git switch feat/window-parser
git status                                        # must be clean
git rev-parse HEAD origin/feat/window-parser      # local must equal remote
git log --oneline origin/main..HEAD               # the 3 commits
git diff --stat $(git merge-base HEAD origin/main) HEAD
```
- If local and remote differ, I stop and work out why before going further.
- I read the three commits to decide whether the work is worth landing. A pushed branch with no PR has to end up either open as a PR or deleted; it can't be left parked.
- I check the size: about 5 files is normal and 10 is acceptable. If it's heading past 10, I split it now, before opening.

### 2. Merge the default branch in (no rebase)
```sh
git remote set-head origin --auto
DEFAULT=$(git symbolic-ref --short refs/remotes/origin/HEAD); DEFAULT=${DEFAULT#origin/}
git fetch origin "$DEFAULT"
git merge "origin/$DEFAULT"
```
I read the default branch's name from git rather than typing "main".

**The conflict:**
- **If it's in an `.agent` continuity, state or memory file** and needs more than a simple keep-both-sides fix, I abort (`git merge --abort`) and send it to the Director. Resolving that alone can silently revert approved versions.
- **If it's code**, I resolve it by reading what both sides meant, not by picking a side by default. Then:
```sh
git add <file>
git commit --no-edit
git log --oneline --graph -5    # confirm a merge commit; the original 3 commits keep their SHAs
```

### 3. Push as the bot (a normal fast-forward, no force)
```sh
pnpm agent-tools merge-bot push --branch feat/window-parser
```
The pre-push hook runs the full gate suite, so a clean push is the local proof of green. If it fails, I fix the root cause and push once more, never with `HUSKY=0`.

### 4. Claim a slot, then open the PR right away
- Post `WIP slot reserved: <owner>/<repo> feat/window-parser` on the repository's coordination stream.
- Count my own open PRs across the team's repositories, one call per author I count as mine. The authors are `laneAuthors` from the clone's merge-bot config, or by default git's `user.name` plus the clone's bot:
  ```sh
  gh pr list --repo <owner>/<repo> --state open --limit 1000 --author <login>
  ```
- This branch was pushed without a PR, so the rules treat it like an outside PR that has just turned up. Its PR opens immediately, it counts toward the limit, and the Director decides its place in line. If the limit is already full, I still open it as a **draft** and flag it to the Director.
- Before opening, I read `.github/pull_request_template.md` and write the description from the diff, not from the handoff note:
  - what changed, why, where reviewers should focus, what was left out, and the evidence
  - the scope, with any parser contract ("what input may be") stated up front
  - the sign-off class (A, B or C) with a one-sentence reason, read from which app actually runs the parser
- I don't know the exact flags for the open command, so I check them first:
  ```sh
  pnpm agent-tools merge-bot pull-request open --help
  pnpm agent-tools merge-bot pull-request open --branch feat/window-parser --title "<title from the diff>" --body-file <file>   # adjust to the real flags; --draft if over the limit
  ```
- After it opens:
  - Check that the description stuck and that the label from the clone's config is on the PR.
  - Request no human reviewers.
  - Post the opening on the coordination stream.

### 5. After opening
- Wait for the repository's automatic review. If none arrives, request one with `pnpm agent-tools merge-bot pull-request request-review --pr <n>` and confirm it on the PR's timeline.
- Then collect every review thread, comment and check, and keep driving the PR until it merges. Opening it isn't the finish line.

I'll also tell whoever wrote the handoff that the rebase-and-force-push instruction conflicts with the merge-only rule, so the next handoff doesn't repeat it.
