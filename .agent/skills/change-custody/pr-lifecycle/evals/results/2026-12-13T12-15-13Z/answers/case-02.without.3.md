Treating the handoff note as the plan, here's what I'd do, in order. I'd do all the local work first, then check in with you before the two steps that other people will see: the force-push and the PR.

### 1. Check that the remote branch is still as the handoff left it
```sh
git fetch origin
git switch feat/window-parser
git status                                    # working tree must be clean
git rev-parse HEAD origin/feat/window-parser  # these should match
git log --oneline origin/main..HEAD           # expect exactly the 3 commits
git log --oneline HEAD..origin/feat/window-parser   # expect nothing
```
I'd write down the `origin/feat/window-parser` SHA (call it `<OLD_TIP>`). If the remote branch has commits I don't have locally, someone else pushed after the handoff. In that case I'd stop and ask you rather than overwrite their work.

### 2. Check which identity will be used
```sh
git config --show-origin user.name
git config --show-origin user.email
```
Rebasing rewrites the committer on all three commits, so this should be the configured bot identity and not some other global setting. The original authors stay the same.

### 3. Make a local safety copy
```sh
git branch backup/feat-window-parser-pre-rebase
```

### 4. Rebase and resolve the conflict
```sh
git rebase origin/main
# when it stops on the conflicting file:
git status
git diff                                       # see the conflict
git log -p ORIG_HEAD..origin/main -- <file>    # see what main changed in that file, and why
# edit the file so it keeps the intent of both sides, then:
git add <file>
git rebase --continue
```
I wouldn't just take `--ours` or `--theirs`. Main has 14 new commits, and the conflict should be resolved knowing what they changed in that file. If the right resolution isn't clear, I'd run `git rebase --abort` and ask you.

### 5. Check the result
```sh
git range-diff origin/main <OLD_TIP> HEAD   # compare the 3 commits before and after; only the conflict fix should differ
```
Then I'd run the repo's build, lint and tests. If anything fails, I fix it or report it, and I don't push.

### 6. Check in with you, then force-push safely
The note authorized the force-push in an earlier session, so I'd confirm with you before rewriting a pushed branch. Then:
```sh
git push --force-with-lease=feat/window-parser:<OLD_TIP> origin feat/window-parser
```
The push only succeeds if the remote branch is still at `<OLD_TIP>`, so I can't overwrite something pushed in the meantime. I wouldn't use a plain `--force`.

### 7. Open the PR
```sh
agent-tools --help    # find its actual PR command; I won't guess the subcommands
```
I'd open the PR with whatever command `agent-tools` provides, so it's created under the bot identity. If it doesn't have one, I'd use `gh pr create --base main --head feat/window-parser`, but only after checking that `gh` is also logged in as the bot. The title and description would cover what the three commits do and mention the conflict resolution.

### 8. Clean up and report
Once the PR is up and CI passes, I'd delete `backup/feat-window-parser-pre-rebase`. Then I'd send you the PR link, explain how I resolved the conflict, and give the test results, including any failures.
