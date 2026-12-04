I'd follow the handoff on opening the PR, but not on the rebase. This repository's PR process says anything coming from the default branch is **merged, never rebased**. That holds even after commits are pushed, and even when a handoff note says otherwise. A rebase would rewrite three commits that are already on the remote, and the force-push would change shared history. So I'd merge `main` in, push normally as the bot, then open the PR.

### 1. Get oriented
```sh
git fetch origin
git remote set-head origin --auto
git symbolic-ref --short refs/remotes/origin/HEAD   # use this name, not a typed "main"
git switch feat/window-parser
git status                                          # must be clean
git log --oneline origin/feat/window-parser..HEAD   # expect nothing: local matches the remote
git log --oneline HEAD..origin/main | wc -l         # expect 14
```

### 2. Merge the default branch in
```sh
git merge origin/main
```
- **If the conflicting file is an agent memory, state or continuity file under `.agent/`**, I stop. The process sends anything beyond a simple combine-both-sides merge of those files to the Director rather than resolving it myself. Easy merges of those files I'd do by hand, never with git's line merge.
- **Otherwise**, I resolve it after reading both sides section by section, not just the conflict markers. Then:
```sh
git add <file>
git commit                     # keep the default merge message
git diff origin/main HEAD --stat   # should list only the branch's own files
```

### 3. Check for accidental deletions
```sh
git diff "$(git merge-base origin/main HEAD)" -- <touched paths> | grep -E "^-" | grep -v "^---"
```
I'd read every line it prints. Each one should be a deletion the branch meant to make, not a change from `main` being undone.

### 4. Push as the bot (an ordinary push, not a force-push)
```sh
pnpm agent-tools merge-bot push --branch feat/window-parser
```
The pre-push hook runs the full set of checks. A clean push means the local checks passed, so I wouldn't run them again.

### 5. Open the PR as the bot
- Fill in `.github/pull_request_template.md` from the diff itself: what changed, why, what reviewers should focus on, what was left out, and the evidence.
- Add the change's sign-off class (A, B or C) with a one-line reason, and a §Scope section.
- The title must name the most serious thing in the diff.
```sh
pnpm agent-tools merge-bot pull-request open --help   # confirm the flags; I don't have them memorised
pnpm agent-tools merge-bot pull-request open ...      # head feat/window-parser, base <default>, title, body file
```
- I'd check that the new PR carries whatever labels the clone's `.github/merge-bot.json` sets. If none are configured, there is no label step.
- I would **not** request any human reviewers.
- A pushed branch with no PR counts as work-in-progress that needs a PR right away. I'd announce the opening on the coordination stream, and it counts toward the open-PR limit.

### 6. Check the PR after opening
```sh
pnpm agent-tools pr state <n>
```
Then I'd read everything on the PR, unfiltered:
- review threads (through GraphQL)
- review bodies, including any suppressed findings
- comments
- every check, plus commit statuses (some required checks only appear there)
- the Sonar result

I'd confirm CI actually ran on the new head with `gh run list --branch feat/window-parser --commit <sha>`. From there the PR is mine to see through review to merge.

### Summary
| Handoff said | I'd do instead | Why |
|---|---|---|
| Rebase onto main | `git merge origin/main` | The process forbids rebasing in changes from main; it would rewrite pushed commits |
| Force-push | Normal push via `merge-bot push` | Nothing gets rewritten, so no force is needed; pushes go through the bot |
| Open the PR | `merge-bot pull-request open` | Same, done as the bot with a description written from the diff |

If you specifically want the rebase anyway, tell me. It goes against a written owner ruling, so I'd want that confirmed explicitly before force-pushing.
