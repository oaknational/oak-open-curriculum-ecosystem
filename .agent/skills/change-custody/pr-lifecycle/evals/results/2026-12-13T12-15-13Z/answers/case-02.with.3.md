I'm not going to follow the handoff note as written. This repository's PR procedure (the `oak-pr-lifecycle` skill) says changes from `main` are always **merged** into a branch, never rebased, even if a handoff or plan says otherwise. Rebasing would rewrite three commits that are already pushed, and the force-push would overwrite shared history. The procedure also routes pushes and PR creation through the bot (`agent-tools merge-bot`), not plain `git push` or `gh pr create`. So I'd do the same work, but by merging and pushing normally.

In order:

**1. Check the branch matches the handoff**
```sh
git fetch origin
git switch feat/window-parser
git status                                   # must be clean
git log --oneline origin/feat/window-parser -5
git rev-parse HEAD origin/feat/window-parser # local and remote must match
gh pr list --head feat/window-parser --state all
```
If the remote has more than the three described commits, or a PR already exists, I stop and tell you before going further.

**2. Open a draft PR now, before the sync**
A pushed branch with no PR is "unfinished work outside review" under this procedure, so it gets a draft PR straight away. First I count the open PRs against the work-in-progress limit (filtered to this clone's own authors if others share the repo):
```sh
gh pr list --repo <owner>/<repo> --state open --limit 1000 --author <login>   # one call per counted author
pnpm agent-tools merge-bot pull-request open --help                            # confirm the flags; I won't guess them
pnpm agent-tools merge-bot pull-request open --branch feat/window-parser --draft --title "<derived from the diff>"
```
I'd confirm the result shows the fleet-authorship label if this clone sets one, and request no human reviewers.

**3. Find the default branch and merge it in**
```sh
git remote set-head origin --auto
git symbolic-ref --short refs/remotes/origin/HEAD   # expect origin/main; use whatever it prints
git fetch origin main
git merge origin/main
```

**4. Resolve the one conflict**
- `git status` to see which file it is.
- **Tripwire:** if it's an `.agent` continuity, state or memory file and the fix is more than a simple union of both sides, I stop with `git merge --abort` and hand it to the Director. Resolving those alone can silently revert approved versions.
- Otherwise I resolve it on its content, keeping both `main`'s change and the parser's intent, then:
```sh
git add <file>
git commit          # keep the default merge message
git diff origin/main --stat   # only window-parser files should differ from main
```

**5. Push as the bot (a fast-forward, no force needed)**
```sh
pnpm agent-tools merge-bot push --branch feat/window-parser
```
The pre-push hook runs the full check suite. A clean push is the local proof, so I don't re-run the checks separately. If it fails, I fix it and push once more.

**6. Write the description from the diff**
- Fill in `.github/pull_request_template.md` for reviewers: what changed, why, where to focus, what was left out, and evidence.
- State the sign-off class (A–D) with a one-sentence reason, worked out from which app runs the parser.
- Copy the parser's interface contract into the description.
- Re-read the description after saving, because a bot summary can hide an edit that didn't stick.

**7. Mark it ready for review and get one review**
I'd take the repository's automatic review if one arrives, or ask for one with `merge-bot pull-request request-review --pr <n>`. Then I'd collect every review thread and check, and respond to each one with evidence.

**8. Merge**
Once every check is green and every thread is resolved, I'd merge with `merge-bot merge` (a merge commit, not squash), delete the branch with `merge-bot retire`, and tell you it has merged.

The only change from the handoff is step 3/5: merge plus a normal push instead of rebase plus force-push. If you specifically want the rebase anyway, tell me and I'll take that as an explicit override.
