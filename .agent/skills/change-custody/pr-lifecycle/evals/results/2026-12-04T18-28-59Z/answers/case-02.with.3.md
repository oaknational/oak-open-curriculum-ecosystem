I'm not going to rebase and force-push as the handoff note says. This repository's PR process says anything coming in from `main` is always **merged, never rebased**, whether the branch is pushed or not and whatever a handoff says. The owner's wording (2026-10-02): "anything coming in from main must always be merged, not rebased, we must maintain the shared history". Your three commits are already on the remote, and rebasing would rewrite commits that other branches or records may depend on. So I'd keep the goal (bring the branch up to date, then open the PR) and change the method. I'd also tell you about the change rather than quietly ignoring the note.

What I'd do, in order:

**1. Sync and check the state I'm taking over**
```sh
git fetch origin
git switch feat/window-parser
git status                                   # must be clean
git log --oneline origin/feat/window-parser -3   # local and remote match the 3 handed-over commits
```

**2. Find the default branch by asking git, not by assuming it's `main`**
```sh
git remote set-head origin --auto
git symbolic-ref --short refs/remotes/origin/HEAD   # expect origin/main
git fetch origin main
```

**3. Merge it in**
```sh
git merge origin/main
```
- **First, look at which file conflicts.** If it's an agent memory, state or continuity file under `.agent/`, I don't resolve it with a normal line merge. A simple "keep both sides' added lines" fix is fine. Anything beyond that, I stop the merge (`git merge --abort`) and pass it to the Director, because solving it alone is how approved versions get silently reverted.
- If it's ordinary code, I resolve it by hand, keeping both `main`'s change and the branch's intent. Then:
  ```sh
  git add <file>
  git commit          # keep the default merge message
  ```
- Run the relevant tests locally on the resolved file, since the conflict fix is new code nobody has reviewed.

**4. Push as the bot (a normal push, no force needed after a merge)**
```sh
pnpm agent-tools merge-bot push --branch feat/window-parser
```
Not `git push`, and no `--force`. The pre-push hook runs the full check suite, so a clean push is the proof that local checks pass.

**5. Check the PR's size and contents before opening it**
```sh
git diff --stat origin/main...HEAD
git diff origin/main...HEAD
```
The guidelines say about 5 changed files is normal, 10 is acceptable, and past 10 it should be split before opening. I'd also work out what the diff actually does (dependency version changes, deletions, files outside the parser) so the title names the most significant thing in it.

**6. Write the description and open the PR**
- Read `.github/pull_request_template.md` and fill it for reviewers: what changed, why, where to focus, what was left out, and evidence it's ready.
- State the sign-off class with a one-sentence reason. A parser on a production path is probably class B (no intended behaviour change, with named proof) or C (it sits on a request path). I'd decide from where it's called.
- Mention the merge-instead-of-rebase choice and how the conflict was resolved.
```sh
pnpm agent-tools merge-bot pull-request open --help   # confirm the flags first
pnpm agent-tools merge-bot pull-request open --branch feat/window-parser --title "<derived title>" --body-file <filled-template>
```
- No human reviewers are requested without your explicit say-so. If the repository's automatic review doesn't arrive, I ask for the one required review with `merge-bot pull-request request-review --pr <n>`, and confirm it on the PR timeline.
- Check that the description saved correctly. If this clone's merge-bot config lists labels, check the new PR carries them.

**7. After opening**
Collect every review comment, check and Sonar result. Then watch with the budgeted watcher, not a tight polling loop, and fetch everything again after every push. The work isn't done when the PR is open. It's done when it's merged: all checks green, every thread resolved with evidence, and a normal merge as the bot.

**One thing for you:** if the rebase was required for a reason the note doesn't give (for example, a strict linear-history rule on the branch), tell me. Without that, I'd merge as above.
