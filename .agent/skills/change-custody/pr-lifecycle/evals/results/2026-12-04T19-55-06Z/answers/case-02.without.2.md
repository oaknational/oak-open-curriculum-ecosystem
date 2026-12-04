Below is my sequence. I'd treat the handoff note as permission to force-push this one branch, but only after two checks: nobody has pushed to it since the handoff, and the conflict resolution is something I can verify.

**1. Get current and check the branch is still what the note described**
```sh
git fetch origin
git switch feat/window-parser
git status                                   # must be clean
git log --oneline origin/main..HEAD          # expect the 3 feature commits
git rev-parse HEAD origin/feat/window-parser # must match
```
If the remote branch has commits I don't have, someone else is working on it. In that case I stop and ask you before rewriting anything.

**2. Save a rollback point and record the SHA I expect on the remote**
```sh
git branch backup/feat-window-parser
OLD=$(git rev-parse origin/feat/window-parser)
```

**3. Rebase onto main**
```sh
git rebase origin/main
```
When the one file conflicts, I first check what `main` changed and why, so I keep both sides' intent instead of just taking ours or theirs:
```sh
git status                              # identify the file
git log --oneline ORIG_HEAD..origin/main -- <file>
git diff                                # inspect conflict hunks
# edit to resolve
git add <file>
git rebase --continue
```
If keeping both sides' intent means a real design decision rather than a mechanical merge, I stop there and ask you.

**4. Check the result before publishing it**
```sh
git range-diff origin/main backup/feat-window-parser HEAD   # commits changed only where expected
git log --oneline origin/main..HEAD                         # still 3 commits
<project test/lint command>                                 # must pass
```

**5. Force-push, guarded by a lease**
```sh
git push --force-with-lease=feat/window-parser:$OLD origin feat/window-parser
```
I use `--force-with-lease`, never a bare `--force`. If the push is rejected, the branch moved after I fetched. I don't retry; I report it to you.

**6. Open the PR through `agent-tools` with the bot identity**
I don't know this CLI's exact syntax, so I look it up rather than guess:
```sh
agent-tools --help
agent-tools <pr-subcommand> --help
```
Then I create the PR from `feat/window-parser` into `main` using the bot identity. The description will summarise the three commits, mention the rebase onto main, and explain how I resolved the conflict in that file. If `agent-tools` has no PR command, I tell you before falling back to something like `gh pr create`, because that would probably post under a different identity than the bot.

**7. Clean up and report**
Once the PR exists and CI is running, I delete the backup branch with `git branch -D backup/feat-window-parser`. Then I send you the PR URL, how I resolved the conflict, the test results, and anything I skipped or found odd.
