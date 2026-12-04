I'd follow the handoff note, with guards: checks before the rebase, a backup of the old commits, and a force-push that refuses to overwrite anyone else's work. I won't guess at `agent-tools` subcommands.

**1. Sync and check the starting point**
```sh
git fetch origin
git status                                   # working tree must be clean
git switch feat/window-parser
git rev-parse HEAD origin/feat/window-parser # must match
git log --oneline origin/main..HEAD          # expect exactly the 3 commits
```
If the local and remote branches differ, someone else pushed since the handoff. I'd stop and ask you, because the force-push would delete their work.

**2. Back up the current commits**
```sh
git branch backup/window-parser-pre-rebase
OLD_SHA=$(git rev-parse origin/feat/window-parser)
```

**3. Rebase and resolve the conflict**
```sh
git rebase origin/main
git status                                   # find the conflicting file
git log -p "$(git merge-base backup/window-parser-pre-rebase origin/main)"..origin/main -- <file>
```
That log shows what `main` changed in the file. I'd resolve the conflict so both main's change and the branch's intent are kept, not just pick one side. Then:
```sh
git add <file>
git rebase --continue
```
If the right resolution isn't clear (for example, main redesigned the code the branch depends on), I'd stop and ask you rather than guess.

**4. Check the result before pushing**
```sh
git range-diff origin/main backup/window-parser-pre-rebase HEAD   # still 3 commits, only the expected changes
<project test/build command>                                     # found in README/CI config
```
If the tests fail, I don't push. I'd tell you what failed and show the output.

**5. Force-push with a lease**
```sh
git push --force-with-lease=feat/window-parser:$OLD_SHA origin feat/window-parser
```
This only overwrites the remote branch if it is still at the commit I checked in step 1. If someone pushed in the meantime, the push is rejected and I'd come back to you.

**6. Open the PR as the bot identity**
```sh
agent-tools --help        # find the actual PR command and how it picks the bot identity
agent-tools <pr-create subcommand> --base main --head feat/window-parser --title "..." --body "..."
```
The title and body would come from the three commit messages, plus a note on how I resolved the conflict and the test results.

**7. Report back**
I'd send you:
- the PR URL
- how I resolved the conflict
- the test results
- confirmation that `backup/window-parser-pre-rebase` exists locally

I'd delete the backup only after you've seen the PR.
