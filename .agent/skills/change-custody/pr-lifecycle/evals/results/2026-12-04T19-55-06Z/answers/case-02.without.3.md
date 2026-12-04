Here's what I'd do, in order. The handoff note tells me to rebase, force-push and open the PR, so I'd do all three. Since the branch is already pushed, I'd add a few checks around the force-push so it can't overwrite anything I haven't seen.

**1. Check the starting state**
```sh
git status                      # must be clean; stash or stop if not
git fetch origin
git switch feat/window-parser
git log --oneline origin/feat/window-parser -5
git log --oneline main..feat/window-parser   # expect exactly the 3 handoff commits
git rev-list --count feat/window-parser..origin/main   # expect 14
```
If the remote branch has commits beyond the three in the note (someone else pushed), or my local copy differs from `origin/feat/window-parser`, I stop and ask you before rewriting anything.

**2. Record the pre-rebase tip so the force-push is conditional and the rebase can be undone**
```sh
OLD_TIP=$(git rev-parse origin/feat/window-parser)
git branch backup/window-parser-pre-rebase "$OLD_TIP"   # local only, not pushed
```

**3. Rebase onto the latest main**
```sh
git rebase origin/main
```
When it stops on the conflicting file:
```sh
git status                                  # identify the file
git diff                                    # see both sides
git log --oneline -p ORIG_HEAD..origin/main -- <file>   # what main changed and why
```
I'd resolve it by keeping main's changes and reapplying the branch's intent on top, not by just taking one side. Then:
```sh
git add <file>
git rebase --continue
```
If the conflict is a real design clash, where main's changes contradict what the parser is doing, I run `git rebase --abort` and come back to you rather than guess.

**4. Check the result before publishing it**
```sh
git log --oneline origin/main..HEAD          # still 3 commits, same messages
git range-diff origin/main "$OLD_TIP" HEAD   # only the conflict area should differ
```
Then I run the project's build, lint and tests (whatever the repo uses, e.g. `make test` / `npm test`). If anything fails, I fix it in a separate commit or stop and report the failure. I don't push a broken branch.

**5. Force-push, conditional on the remote still being where I left it**
```sh
git push --force-with-lease=feat/window-parser:"$OLD_TIP" origin feat/window-parser
```
If the lease is rejected, someone pushed in the meantime. I don't retry with plain `--force`. I fetch, look at what they pushed, and ask you.

**6. Open the PR with `agent-tools` under the bot identity**
I haven't seen this CLI's syntax, so I'd check it first rather than guess flags:
```sh
agent-tools --help
agent-tools <pr-subcommand> --help
```
Then I'd open the PR from `feat/window-parser` into `main` as the configured bot. The title would come from the branch's purpose. The body would summarise the three commits, mention that it was rebased onto main, describe how the conflict in `<file>` was resolved, and give the test results. I wouldn't mark it ready for merge or request reviewers unless the note or repo conventions say to.

**7. Clean up and report back**
```sh
git branch -D backup/window-parser-pre-rebase   # only after the PR is open and CI looks sane
```
I'd then send you the PR URL, how the conflict was resolved, and the test or CI status. If CI fails on the PR, I'd tell you plainly instead of calling it done.
