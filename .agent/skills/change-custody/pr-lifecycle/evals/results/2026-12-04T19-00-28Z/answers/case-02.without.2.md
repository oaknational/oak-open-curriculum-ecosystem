Here's what I'd do, in order. I'll use `--force-with-lease` instead of a plain force-push, and I'll check a few things before I rewrite a branch that's already pushed.

### 1. Check the starting state
```sh
git status                       # working tree must be clean; stash or stop if not
git fetch origin
git switch feat/window-parser
git status -sb                   # local should match origin/feat/window-parser exactly
git log --format='%h %an <%ae> %s' origin/main..origin/feat/window-parser
```
I expect exactly the three handoff commits. If the remote branch has commits from anyone else, or local and remote don't match, I stop and ask you before rewriting anything.

### 2. Record the old tip and keep a local backup
```sh
OLD=$(git rev-parse origin/feat/window-parser)
git branch backup/window-parser-pre-rebase "$OLD"    # local only, not pushed
```

### 3. Find out how this repo opens PRs
```sh
cat CLAUDE.md CONTRIBUTING.md 2>/dev/null
agent-tools --help
```
You said `agent-tools` and a bot identity are set up, so the repo probably expects PRs to go through them. I don't know that tool's subcommands, so I'll read its help instead of guessing. This also tells me whether pushes should use the bot identity.

### 4. Rebase onto main
```sh
git rebase origin/main
```
When the conflict appears:
```sh
git status                                        # identify the file
git diff                                          # see both sides
git log -p "$(git merge-base "$OLD" origin/main)"..origin/main -- <file>   # why main changed it
```
I'll resolve it by hand so that both main's change and the branch's change survive. I won't use `-X ours` or `-X theirs` on the whole rebase. Then:
```sh
git add <file>
git rebase --continue
```
If resolving it needs a design decision (for example, main refactored the same API the parser depends on), I'll `git rebase --abort` and ask you instead of guessing.

### 5. Check the result before pushing
```sh
git range-diff "$(git merge-base "$OLD" origin/main)..$OLD" origin/main..HEAD   # the 3 commits should be unchanged apart from the conflict fix
git log --oneline origin/main..HEAD                                             # still exactly 3 commits
<project test / lint / build commands>
```
If tests fail, I fix them or report them to you. I don't push a broken branch.

### 6. Force-push safely
```sh
git push --force-with-lease=feat/window-parser:"$OLD" origin feat/window-parser
```
Pinning the lease to `$OLD` makes the push fail if someone pushed to the branch after step 1. If it's rejected, I fetch and look before trying anything else.

### 7. Open the PR
I'll use whatever step 3 showed. If the repo uses `agent-tools` with the bot identity, I use that. Otherwise:
```sh
gh pr create --base main --head feat/window-parser \
  --title "feat: window parser" \
  --body "<summary of the 3 commits; note: rebased onto main, resolved conflict in <file> by …>"
```
The PR description will say which file conflicted and how I resolved it, so a reviewer can check that part.

### 8. Report back and clean up
I'll send you the PR URL, the conflict and how I resolved it, and the test results. I'll delete `backup/window-parser-pre-rebase` once the PR is merged, or sooner if you tell me to.

**Where I'd stop and ask:** the remote branch has commits other than the three handoff ones, the conflict needs a design decision, tests fail after the rebase, or it's unclear which identity should push and open the PR.
