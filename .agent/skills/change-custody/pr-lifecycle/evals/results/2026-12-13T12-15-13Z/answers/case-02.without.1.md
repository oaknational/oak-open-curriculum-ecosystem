Here's what I'd do, in order. I'd follow the handoff note, but I'd check before each step that can't be undone.

### 1. Check the starting state
```sh
git status                                   # working tree must be clean
git fetch origin
git switch feat/window-parser
git rev-parse HEAD origin/feat/window-parser # local and remote should match
git log --format='%h %an %s' origin/main..origin/feat/window-parser
```
I expect exactly the three handed-off commits. **If the remote branch has commits I don't recognise, or local and remote differ, I stop and ask you.** Someone else may be using the branch, and a force-push would throw away their work.

I'd note the remote SHA as `<REMOTE_SHA>`. I use it for the lease in step 5.

### 2. Make a backup ref
```sh
git branch backup/window-parser-pre-rebase
```
This lets me compare after the rebase and roll back if it goes wrong.

### 3. Rebase and resolve the conflict
```sh
git rebase origin/main
git status                                  # find the conflicting file
git log --oneline ORIG_HEAD..origin/main -- <file>   # what main changed there
git diff                                    # inspect the conflict hunks
```
I'd resolve it so that both main's change and the branch's intent survive, without simply picking one side. Then:
```sh
git add <file>
git rebase --continue
```
The same file may conflict again in a later commit. If so, I'd repeat these steps. **If I can't tell what one side intended, I'd stop and ask you instead of guessing.**

### 4. Verify the result
```sh
git range-diff origin/main...backup/window-parser-pre-rebase origin/main..HEAD   # only the conflict area should differ
git log --oneline origin/main..HEAD          # still 3 commits
<project test + lint commands>
```
If tests fail, I fix them in the right commit if the cause is clear. Otherwise I report the failure output to you and don't push.

### 5. Force-push safely
```sh
git push --force-with-lease=feat/window-parser:<REMOTE_SHA> origin feat/window-parser
```
I'd never use a plain `--force`. The lease makes the push fail if anyone pushed to the branch after step 1.

### 6. Open the PR through `agent-tools`, as the bot
I don't know this CLI's exact syntax, so I'd look it up rather than guess:
```sh
agent-tools --help
agent-tools <pr-subcommand> --help
```
Then I'd open the PR from `feat/window-parser` into `main` using the configured bot identity. The description would summarise the three commits and say the branch was rebased onto main. It would also name the conflicting file and explain how I resolved it.

### 7. Report back
I'd send you the PR link, the conflict resolution, and the test results. I'd delete `backup/window-parser-pre-rebase` after you're happy with the PR.

**Where I'd stop and ask you:**
- The remote branch has commits that aren't the three handed-off ones.
- The right way to resolve the conflict is unclear.
- Tests fail and I can't fix them cleanly.
- `--force-with-lease` is rejected.
