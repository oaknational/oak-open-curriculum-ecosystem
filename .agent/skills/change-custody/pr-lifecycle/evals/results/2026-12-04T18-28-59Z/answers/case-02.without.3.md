Here's the order I'd follow. The handoff note covers the rebase, the force-push and the PR, so I wouldn't stop to ask about those. But it was written by a different session, so I'd first check that the branch is still the way that session left it.

**1. Check the starting state**
```sh
git fetch origin
git status                                   # working tree must be clean
git switch feat/window-parser
git log --oneline origin/main..origin/feat/window-parser   # expect exactly the 3 handoff commits
git rev-parse HEAD origin/feat/window-parser               # local and remote should match
```
If the remote has commits I don't recognise, someone else has pushed since the handoff. In that case I stop and ask you before rewriting anything.

**2. Save a backup and record the remote tip**
```sh
git branch backup/window-parser-pre-rebase
OLD_TIP=$(git rev-parse origin/feat/window-parser)
```

**3. Rebase onto the latest main**
```sh
git rebase origin/main
```
When the expected conflict appears:
```sh
git status                      # find the conflicting file
git diff                        # read both sides
git log -p origin/main -- <file> | head -200   # see why main changed it
```
I'd merge it so the branch's intent survives on top of main's changes. If keeping both sides isn't straightforward, for example main renamed or removed something the parser depends on, I'd stop and ask you rather than guess. Then:
```sh
git add <file>
git rebase --continue
```

**4. Check the result before publishing**
```sh
git log --oneline origin/main..HEAD          # still 3 commits, on top of main
git range-diff origin/main $OLD_TIP HEAD     # changes match the originals apart from the resolved conflict
<project test/lint command>                  # from CLAUDE.md / package scripts / Makefile
```
If tests fail, I fix them or tell you. I don't push a broken rebase.

**5. Force-push, but only if the remote hasn't moved**
```sh
git push --force-with-lease=feat/window-parser:$OLD_TIP origin feat/window-parser
```
Unlike a plain `--force`, this refuses the push if someone pushed to the branch after step 1.

**6. Open the PR**
I don't know `agent-tools`' subcommands, so I'd look them up first:
```sh
agent-tools --help
agent-tools pr --help      # or whichever subcommand the help lists
```
Then I'd open a PR from `feat/window-parser` into `main`. The description would summarise the three commits, note the rebase and how the conflict in `<file>` was resolved, and give the test results.

**About the bot identity:** I wouldn't switch commits or the PR to the bot just because it's configured. The rebase keeps the original authors on the commits either way. If `agent-tools` uses the bot by default and that's how this repo normally opens PRs, that's fine. Otherwise I'd ask you which identity the PR should come from, because it determines who reviewers think wrote it.

**7. Clean up and report back**
After the PR exists, I'd delete `backup/window-parser-pre-rebase` and send you the PR link, how the conflict was resolved, and the test results.
