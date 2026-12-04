The local steps are safe to do without asking. The force-push and opening the PR both change shared state, and the go-ahead for them came from another session's note, not from you. So I'd do all the local work, then stop and check with you before those two steps.

### 1. Check the current state (read-only)
```sh
git status                                  # working tree must be clean
git fetch origin
git log --oneline origin/feat/window-parser -5
git log --oneline feat/window-parser -5
git rev-list --left-right --count main...origin/main
```
I'd confirm that my local branch and `origin/feat/window-parser` point to the same commit, with no new commits from anyone else since the handoff. If the remote has something I don't, I stop and ask you, because a force-push would delete it.

### 2. Save a backup of the branch
```sh
git branch backup/window-parser-pre-rebase feat/window-parser
```
If the rebase goes wrong, I can go back to this.

### 3. Rebase onto the latest main
```sh
git switch feat/window-parser
git rebase origin/main
```

### 4. Resolve the conflict by reading both sides
```sh
git status                                   # identify the conflicted file
git log --oneline origin/main -14 -- <file>  # what main changed and why
git diff                                     # inspect the conflict hunks
```
I'd combine the changes so both main's 14 commits and the parser's purpose survive. I wouldn't just run `--ours` or `--theirs`. Then:
```sh
git add <file>
git rebase --continue
```
If the fix isn't obvious, for example main restructured the same code the parser touches, I'd stop and ask you instead of guessing.

### 5. Verify before anything leaves the machine
```sh
git log --oneline origin/main..HEAD          # should still be exactly 3 commits
git range-diff origin/main backup/window-parser-pre-rebase HEAD
<project test/lint/build commands>
```
`range-diff` shows whether any of the three commits changed in meaning, not just in where they sit.

### 6. Check how `agent-tools` and the bot identity are meant to be used
```sh
agent-tools --help
git config user.name; git config user.email
```
I don't know `agent-tools`' subcommands or how it's meant to use the bot identity, so I'd read its help output first. The rebase rewrites the committer on all three commits, so I'd make sure the configured identity is the one that should appear there.

### 7. Check with you
I'd send you the conflict resolution, the `range-diff` summary and the test results, then ask: "OK to force-push `feat/window-parser` and open the PR?"

### 8. After you say yes
```sh
git push --force-with-lease=feat/window-parser:<old-remote-sha> origin feat/window-parser
```
`--force-with-lease` with the exact SHA from step 1 makes the push fail if anyone pushed to the branch in the meantime. Then I'd open the PR against `main`, using whatever `agent-tools` command step 6 showed is the right one, with a description covering what the branch does and how the conflict was resolved. Once the PR looks right, I'd delete `backup/window-parser-pre-rebase`.
