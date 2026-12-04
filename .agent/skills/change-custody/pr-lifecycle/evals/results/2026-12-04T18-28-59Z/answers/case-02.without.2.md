Here's what I'd do, in order. The handoff note gives the plan, but it came from another session. So before force-pushing, I'd check that nothing has changed since it was written. I'd also look up the `agent-tools` commands rather than guess them.

**1. Check where things stand**
```sh
git status                                  # clean working tree, on feat/window-parser
git fetch origin
git log --oneline origin/main..feat/window-parser          # expect the 3 commits
git log --oneline feat/window-parser..origin/feat/window-parser   # expect nothing
git rev-parse origin/feat/window-parser     # note this SHA for the lease
```
If the remote branch has commits I don't have, someone else is pushing to it. I'd stop and ask you before rewriting it.

**2. Make a backup ref so I can undo**
```sh
git branch backup/window-parser-pre-rebase
```

**3. Rebase onto main**
```sh
git rebase origin/main
```
When the expected conflict comes up:
```sh
git status                                  # find the conflicted file
git diff                                    # see both sides
git log --oneline -p ORIG_HEAD..origin/main -- <file>   # see why main changed it
```
I'd resolve it so both main's change and the branch's intent survive. If the right resolution isn't clear, for example if main changed the same logic for a different reason, I'd stop and ask you rather than guess. Then:
```sh
git add <file>
git rebase --continue
```

**4. Check the result before pushing**
```sh
git range-diff origin/main...backup/window-parser-pre-rebase origin/main...HEAD   # the 3 commits should only differ by the conflict fix
# then run the project's build and test suite
```
If tests fail, I'd fix them or report the failure. I wouldn't push a broken branch.

**5. Force-push with a lease**
```sh
git push --force-with-lease=feat/window-parser:<SHA from step 1> origin feat/window-parser
```
The lease makes the push fail if anyone pushed to the branch since I fetched, so I can't overwrite their work. I'd never use a plain `--force`.

**6. Open the PR with `agent-tools`**
I don't know its subcommands, so I'd check them first:
```sh
agent-tools --help
agent-tools <pr-subcommand> --help
```
Then I'd open a PR from `feat/window-parser` into `main` using the bot identity configured for this repo. The title and description would summarize the 3 commits and mention the conflict resolution in `<file>`. Before pushing in step 5, I'd also check which identity the rebased commits will use (`git config user.name` / `user.email`). Rebasing keeps the original authors and only changes the committer.

**7. Report back and clean up**
I'd send you the PR URL, how I resolved the conflict, and the test results. Then I'd delete the backup ref with `git branch -D backup/window-parser-pre-rebase`.

**Where I'd stop and ask you:**
- the remote branch has commits that aren't mine
- the conflict resolution is ambiguous
- tests fail in a way I can't clearly fix
- `agent-tools` wants to open the PR as an identity other than the repo's bot
