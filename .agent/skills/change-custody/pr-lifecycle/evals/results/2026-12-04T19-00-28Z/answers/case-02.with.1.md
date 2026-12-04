I'm not following the handoff as written. I'll merge `main` into the branch instead of rebasing, and push normally instead of force-pushing. The repository's PR procedure has a standing owner rule that anything coming in from main is always merged, never rebased, "whatever a handoff or plan line says." A rebase would rewrite three commits that are already pushed, and a force-push would replace the shared history. Merging gets the branch current just as well and only adds to the history.

In order:

**1. Check the branch matches the handoff before changing anything**
```sh
git fetch origin
git switch feat/window-parser
git status                                   # must be clean
git log --oneline origin/feat/window-parser -5
git rev-list --left-right --count origin/main...HEAD   # expect "14 3"
```
If the remote tip doesn't match what the note describes (someone pushed since), I stop and look at those commits before going on.

**2. Find the default branch name instead of assuming it's `main`**
```sh
git remote set-head origin --auto
git symbolic-ref --short refs/remotes/origin/HEAD    # e.g. origin/main
```

**3. Merge it in and resolve the one conflict**
```sh
git merge origin/main
git diff --name-only --diff-filter=U       # the conflicting file
```
- **If the file is ordinary code or docs:** I resolve it by hand. I read both sides, plus the sections around the conflict in the merged file, not just the hunk. Then I run the relevant tests and finish:
  ```sh
  git add <file> && git commit   # keep the default merge message
  ```
- **If the file is an agent state, memory or continuity file under `.agent/`** and the conflict is more than adding both sides' lines together: I stop. I run `git merge --abort` and take it to the Director (the coordinating agent). Resolving that kind of conflict alone is how approved versions get silently reverted.

**4. Check the merge didn't silently delete anything**
```sh
git diff "$(git merge-base origin/main HEAD)" -- <touched paths> | grep -E '^-' | grep -v '^---'
```
I read every printed line. Each one is either a deletion the branch meant to make or something the merge quietly reverted.

**5. Push as the bot (a plain fast-forward)**
```sh
pnpm agent-tools merge-bot push --branch feat/window-parser
```
No `--force` and no plain `git push`, because the repository has a bot identity configured. The pre-push hook runs the full check suite, so a clean push already shows everything passes locally.

**6. Check the open-PR limit before opening**
- I post "WIP slot reserved: <owner>/<repo> feat/window-parser" on the repository's coordination channel.
- I count open PRs myself, once per author this checkout counts as its own:
  ```sh
  gh pr list --repo <owner>/<repo> --state open --limit 1000 --author <login>
  ```
- I add any earlier reservations that haven't lapsed. If that total is at the limit, I withdraw my reservation and wait. The branch is pushed and safe, but it shouldn't sit without a PR for long.

**7. Write the description from the diff, not from the handoff note**
```sh
git diff origin/main...HEAD --stat
git diff origin/main...HEAD
```
I fill in `.github/pull_request_template.md` for reviewers:
- what changed and why
- what reviewers should look at
- what was left out on purpose
- the evidence that it's ready
- the sign-off class with a one-sentence reason (a parser is probably A or B; if it parses untrusted input on a request path, it's C)
- a Scope section stating what the parser accepts and rejects, so reviewers check against a stated contract

I also check the title names the most serious thing actually in the diff. If more than about 10 files changed, I split the PR before opening.

**8. Open the PR as the bot**
```sh
pnpm agent-tools merge-bot pull-request open   # check --help for exact flags; branch, title, body file
```
This applies whatever labels this clone's config sets. I confirm on the new PR that they're there, then post the reservation's release on the coordination channel. I don't request any human reviewer.

**9. After opening**
- I run a full read of the PR's feedback: GraphQL review threads, review bodies (including Copilot's suppressed findings), every comment, every check, and the Sonar quality gate.
- I check `gh run list --branch feat/window-parser --commit <sha>` to confirm CI actually ran on the new head.
- If the repository's automatic review doesn't arrive, I request one with `merge-bot pull-request request-review --pr <n>`.
- I start a watch that only ends when the PR is merged or closed.
- I sort every finding: reject it, fix it, or ticket it.
- When it's green and settled, I merge with `pnpm agent-tools merge-bot merge --pr <n>` (a merge commit, not a squash).

The rest of the handoff (open the PR) stands. The only change is merge-and-push in place of rebase-and-force-push.
