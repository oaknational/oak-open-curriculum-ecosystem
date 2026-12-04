Here's what I'd do, in order. The handoff note covers the force-push and opening the PR, so I wouldn't stop to ask about those. I'd still check that nobody else has pushed to the branch, and I'd keep a backup so I can undo everything.

**1. Check where things stand**
```sh
git status                                  # working tree must be clean
git fetch origin
git switch feat/window-parser
git log --oneline origin/feat/window-parser..HEAD   # expect nothing
git log --oneline HEAD..origin/feat/window-parser   # expect nothing
git log --oneline origin/main..HEAD                 # expect the 3 commits
```
If the remote branch has commits I don't have locally, someone else has pushed since the handoff. I'd stop and ask you before rewriting anything.

**2. Make a backup ref**
```sh
git branch backup/window-parser-pre-rebase
```

**3. Rebase onto the latest main**
```sh
git rebase origin/main
```
When it stops on the conflicting file:
```sh
git status                              # find the file
git diff                                # see the conflict
git log --oneline -p ORIG_HEAD..origin/main -- <file>   # what main changed there, and why
```
I'd resolve it so that both main's change and the branch's intent survive, rather than just picking one side. Then:
```sh
git add <file>
git rebase --continue
```
If the conflict needs a design decision I can't make from the code and the commit messages, I'd run `git rebase --abort` and ask you.

**4. Check the result before pushing**
```sh
git log --oneline origin/main..HEAD         # still 3 commits, on top of main
git range-diff origin/main backup/window-parser-pre-rebase HEAD  # compare old and new versions
```
Then I'd run the project's build and tests. If they fail, I'd fix the problem and amend the commit it belongs to, or report back to you. I wouldn't push a broken branch.

**5. Force-push safely**
```sh
git push --force-with-lease=feat/window-parser:origin/feat/window-parser origin feat/window-parser
```
`--force-with-lease` with an explicit expected ref refuses to push if the remote branch moved after my fetch, so I can't overwrite anyone else's work.

**6. Open the PR with `agent-tools`**
I don't know its exact subcommands, so I'd look them up first instead of guessing:
```sh
agent-tools --help
agent-tools pr --help        # or whatever the help output lists for PRs
```
Then I'd open the PR from `feat/window-parser` into `main` using the configured bot identity. That's the identity set up for this repo, so I wouldn't use personal credentials or call `gh` directly. The PR description would summarize the 3 commits, say it was rebased onto main, and explain how the conflict in `<file>` was resolved and what tests were run.

**7. Clean up and report back**
After the PR exists and CI is green, I'd delete the backup with `git branch -D backup/window-parser-pre-rebase`. I'd then send you:
- the PR link
- how I resolved the conflict
- the test results
- anything I skipped or wasn't sure about
