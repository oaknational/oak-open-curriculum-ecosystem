I'm departing from the handoff note on one point. The repository's PR procedure says changes from the default branch are always **merged** into a branch, never rebased, "whatever a handoff or plan line says." The three commits are already pushed, and rewriting them breaks shared history and anything that depends on those commit IDs. So I would **merge `main` in and not force-push**. Everything else in the note stands.

### 1. Check the branch and find the default branch
```sh
git switch feat/window-parser
git status                       # must be clean
git fetch origin
git status -sb                   # confirm local matches origin/feat/window-parser (nothing unpushed or diverged)
git remote set-head origin --auto
git symbolic-ref --short refs/remotes/origin/HEAD    # expect origin/main; use whatever it prints
```

### 2. Merge `main` in
```sh
git fetch origin main
git merge origin/main
```
- **If the conflicting file is an `.agent` continuity, state or memory file:** a conflict there that is more than adding both sides' lines stops the work. I'd run `git merge --abort` and send it to the Director rather than resolve it myself, because resolving these alone is how approved versions get silently reverted.
- **Otherwise:** I'd read both sides (`git diff`, `git log origin/main -- <file>`), combine them by meaning rather than just picking one side, then `git add <file>` and `git commit` (keeping the default merge message). After that I'd run the tests for the affected area locally to check the combined result.

### 3. Push as the bot
```sh
pnpm agent-tools merge-bot push --branch feat/window-parser
```
This is a normal fast-forward push, because the merge only adds a commit. The pre-push hook runs the full set of checks, so a clean push is the proof that everything passes locally. I would not use `git push --force` or a plain `git push`.

### 4. Check the open-PR limit before opening
A pushed branch with no PR counts as an external arrival, so its PR should open right away, but within the limit on open PRs:
- Post `WIP slot reserved: <owner>/<repo> feat/window-parser` on the repository's coordination stream.
- Count my own open PRs on each repository:
  ```sh
  gh pr list --repo <owner>/<repo> --state open --limit 1000 --author <login>
  ```
  I'd run this once for my git user and once for the bot (`<appSlug>[bot]`), leaving out the coordination PR.
- Open only if that count plus any earlier reservations still in force is under the limit. If not, I'd withdraw the reservation and report back rather than open.

### 5. Write the description from the diff
- `git diff origin/main...HEAD --stat` and the full diff. I'd write the title and summary from the actual change, not from the handoff note, and make sure the title names the most serious thing in it.
- Fill in `.github/pull_request_template.md` for reviewers: what changed and why, what to focus on (a parser is exactly the kind of thing to check against tests that failed before the fix and pass after), what was left out, and the evidence.
- State the sign-off class with a one-sentence reason (A, B or C, based on which app calls the parser). If it's C, it also needs the owner's explicit go-ahead before merging.
- Include the scope section and the parser's contract (what inputs it accepts).
- Mention the merged-in `main` conflict and how I resolved it.

### 6. Open the PR as the bot
```sh
pnpm agent-tools merge-bot pull-request open --help    # confirm exact flags first
pnpm agent-tools merge-bot pull-request open --branch feat/window-parser --title "…" --body-file <file> --draft
```
I'd open it as a draft, the default for a pushed branch found without a PR. I would not request any human reviewers. Afterwards I'd check that the new PR carries the bot-authorship label (it's added from `pullRequestLabels` in `.github/merge-bot.json`; if that's not set, I'd add the label by hand) and that the description saved correctly. Then I'd post the PR number on the coordination stream, which closes the reservation.

### 7. Read the first review round
Once the repository's automatic review arrives, I'd read every review thread, comment, check and Sonar issue, and deal with each finding on its merits. If no automatic review arrives, I'd request one with `merge-bot pull-request request-review --pr <n>`. I'd only mark it ready and merge (merge commit, through the bot's normal merge command) once every check is green and every thread is resolved. I'd tell you when it merges.

**Two things for you:** if you specifically want the rebase and force-push despite the merge-only rule, I need your explicit word, because that rule overrides handoff notes. And if the conflict turns out to be in an `.agent` state file, the merge stops at step 2 and goes to the Director.
