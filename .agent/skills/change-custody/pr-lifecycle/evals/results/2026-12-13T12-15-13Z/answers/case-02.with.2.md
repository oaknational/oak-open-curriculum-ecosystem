I'd follow the handoff's goal but not its method. The handoff says to rebase and force-push. This repository's PR process says the opposite: changes from `main` are always **merged** into a feature branch, never rebased, even when the branch is already pushed. The owner's ruling: "anything coming in from main must always be merged, not rebased, we must maintain the shared history." The three commits are already on the remote, so rewriting them would also break anything that points at them. A merge needs no force-push.

Here is what I'd do, in order:

**1. Check the branch and find the default branch's name**
```sh
git fetch origin
git switch feat/window-parser
git status                                   # must be clean
git log --oneline origin/feat/window-parser..HEAD   # expect nothing: local matches what was pushed
git remote set-head origin --auto
git symbolic-ref --short refs/remotes/origin/HEAD   # use this output, don't assume "main"
```

**2. Merge `main` in**
```sh
git merge origin/main
```
For the one conflicting file:
- **If it's an `.agent` continuity, state or memory file:** combine both sides by hand using the `semantic-merge` skill. If the conflict is more than both sides adding lines, I stop (`git merge --abort`) and send it to the Director rather than resolving it myself.
- **Otherwise:** resolve it so both sides' intent survives, then run that area's tests.

```sh
git add <file>
git commit            # the default merge commit message
git diff origin/main --stat   # should list only the branch's own files
```

**3. Push as the bot, with no force**
```sh
pnpm agent-tools merge-bot push --branch feat/window-parser
```
The pre-push hook runs the full set of local checks, so a clean push is the proof they pass. If the push is rejected, I'd find out why rather than add `--force`.

**4. Check the open-PR limit, then open the PR straight away**
A pushed branch with no PR counts as unfinished work, so the PR should open now. First I'd post `WIP slot reserved: <owner>/<repo> feat/window-parser` on the repository's coordination stream. Then I'd count the open PRs by our own authors:
```sh
gh pr list --repo <owner>/<repo> --state open --limit 1000 --author <login>   # once per counted author, including <appSlug>[bot]
```
If we're at the limit, the branch still gets its PR, opened as a draft, and the Director decides where it goes in the queue. I'd say that on the coordination stream rather than skip the step.

**5. Write the description from the diff**
- Read `.github/pull_request_template.md`.
- Read `git diff origin/main...HEAD` directly, not the handoff note.
- The title names the most significant change actually in the diff.
- The body covers what changed, why, what reviewers should focus on, what was left out, and the evidence it's ready. It also states the scope and the sign-off class (A, B or C) with a one-sentence reason.
- If the parser has a fixed contract, I copy it from the code's doc comment.

**6. Open it**
```sh
pnpm agent-tools merge-bot pull-request open ...   # --draft if the limit applies; check --help for the exact flags
```
- I'd check the new PR has this clone's configured label. If the config sets none, I add the label by hand.
- I'd request no human reviewers; that's the owner's decision.
- I'd request no extra Copilot or Codex review unless I have a stated reason.

**7. After opening**
- Collect the automatic review, every review thread, all comments and all checks on the current head.
- Deal with each finding on its merits.
- Keep shepherding until it merges. Opening the PR isn't the end of the job.

I'd also add a one-line note to the handoff record saying the rebase instruction was replaced by a merge, and why, so the next session doesn't redo it.
