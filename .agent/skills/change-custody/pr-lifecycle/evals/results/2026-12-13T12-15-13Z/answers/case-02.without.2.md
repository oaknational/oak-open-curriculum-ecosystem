Here's what I'd do, in order. I'd do the local, reversible steps on my own and stop once before the force-push.

**1. Check the starting state**
```sh
git fetch origin
git switch feat/window-parser
git status -sb
git rev-parse HEAD origin/feat/window-parser     # local and remote should match
git log --oneline origin/main..origin/feat/window-parser   # expect exactly the 3 handoff commits
```
If the remote has commits I don't have locally, someone else has pushed since the handoff. In that case I stop and ask you, because a force-push would delete their work. I'd also write down the remote SHA for step 6.

**2. Make a backup branch**
```sh
git branch backup/window-parser-pre-rebase
```

**3. Rebase and resolve the conflict**
```sh
git rebase origin/main
git status                                   # find the conflicting file
git log -p ORIG_HEAD..origin/main -- <file>  # see what main changed in that file and why
# edit the file, keeping both main's changes and the branch's intent
git add <file>
git rebase --continue
```
If the conflict turns out to be a real design clash rather than a mechanical merge, I stop and ask you instead of guessing.

**4. Check the result**
```sh
git range-diff origin/main origin/feat/window-parser HEAD   # are the 3 commits unchanged apart from the conflict fix?
<project test/lint command>
```

**5. Check in with you**
I'd show you a short summary of how I resolved the conflict, and the test results. Then I'd ask before pushing. The handoff note asks for a force-push, but it came from a different session. A force-push rewrites history that's already public, and the conflict fix is my judgment call, so I want your go-ahead for this step.

**6. Force-push safely, once you approve**
```sh
git push --force-with-lease=feat/window-parser:<sha from step 1> origin feat/window-parser
```
This refuses to push if the remote branch has moved since I checked it. I'd never use a plain `--force`.

**7. Open the PR**
First I'd check the repo docs (CLAUDE.md, CONTRIBUTING) to see whether PRs are supposed to go through `agent-tools`. If they are, I'd use the documented command. If not:
```sh
gh pr create --base main --head feat/window-parser \
  --title "feat: window parser" \
  --body "<summary of the 3 commits + note on the conflict resolution with main>"
```
I'd only use the bot identity if the repo says agent PRs should come from it. Being configured isn't enough reason to switch who the work is attributed to. The rebase keeps the original commit authors and only changes the committer field.

**8. Clean up**
```sh
git branch -D backup/window-parser-pre-rebase
```
I'd only delete the backup after the PR is open and CI passes. Then I'd send you the PR link.
