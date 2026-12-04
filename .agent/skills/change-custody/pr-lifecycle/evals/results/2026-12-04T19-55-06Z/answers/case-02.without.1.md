Here's the order I'd work in. I'd follow the handoff note, but check before each step that can't be undone or that other people will see: the force-push and opening the PR.

### 1. Check the branch matches what the note describes
```sh
git status                                   # working tree must be clean
git fetch origin
git switch feat/window-parser
git log --oneline origin/main..origin/feat/window-parser   # expect exactly 3 commits
git log --oneline HEAD..origin/feat/window-parser          # expect nothing
git rev-parse origin/feat/window-parser                    # write this SHA down for the lease
```
If the remote branch has commits I don't have locally, or more than three commits, someone else has pushed since the handoff. In that case I'd stop and ask you before rewriting anything.

### 2. Make a backup ref
```sh
git branch backup/window-parser-pre-rebase
```

### 3. Rebase onto main and resolve the conflict
```sh
git rebase origin/main
git status                                   # find the conflicted file
git log --oneline -p ORIG_HEAD..origin/main -- <file>   # see what main changed in that file and why
```
I'd edit the file so it keeps both main's change and the branch's intent. Then:
```sh
git add <file>
git rebase --continue
```
If the right merge isn't clear, for example main reworked the same logic, I'd run `git rebase --abort` and ask you rather than guess.

### 4. Check the result before pushing
```sh
git log --oneline origin/main..HEAD          # still 3 commits, same messages
git range-diff origin/main...backup/window-parser-pre-rebase origin/main...HEAD
```
Then I'd run the project's build and test suite. If tests fail, I don't push. I report the failures with their output.

### 5. Force-push with a lease
```sh
git push --force-with-lease=feat/window-parser:<SHA-from-step-1> origin feat/window-parser
```
A plain `--force` would overwrite anything pushed since step 1. The explicit lease makes the push fail instead.

### 6. Open the PR
I haven't seen how `agent-tools` works, so I'd read its help before using it rather than guess its commands:
```sh
agent-tools --help
agent-tools <pr-subcommand> --help
```
Then I'd open the PR with it, using the configured bot identity:
- **Base:** `main`, **head:** `feat/window-parser`
- **Title and description:** written from the three commits. The description would note that the branch was rebased onto main and which file had the conflict and how I resolved it.

If the tool would open the PR as someone other than the bot, or would also request reviewers or notify people, I'd check with you first. The note only says "open the PR".

### 7. Clean up and report back
```sh
git branch -D backup/window-parser-pre-rebase   # only after the push and PR are confirmed
```
I'd tell you the PR URL, how I resolved the conflict, and the test results, including any failures.
