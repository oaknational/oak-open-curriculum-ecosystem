I'm not following the handoff note as written. This repository's PR procedure says anything coming in from `main` is **merged, never rebased, pushed or not, whatever a handoff says**. The owner's reason: "we must maintain the shared history." These three commits are already on the remote, so a rebase plus force-push would rewrite history that others may depend on. Merging also means no force-push is needed. Pushes and PR opening go through the bot (`agent-tools merge-bot`), not plain `git push` or `gh`.

Here is what I'd do, in order.

**1. Take stock of the branch without changing anything**
```sh
git fetch origin
git switch feat/window-parser
git status                                  # must be clean
git log --oneline origin/feat/window-parser -3
git diff --stat origin/feat/window-parser...HEAD   # local and remote agree?
```
- **Why:** I need to confirm my local copy matches what's pushed before touching it.

**2. Find the default branch name instead of assuming it**
```sh
git remote set-head origin --auto
git symbolic-ref --short refs/remotes/origin/HEAD   # expect origin/main
```

**3. Open the PR as a draft now, before the merge**
- **Why:** The procedure counts a pushed branch with no PR as unsafe. It should get a draft PR as soon as it's found.
- **Work-in-progress limit:** first post `WIP slot reserved: <owner>/<repo> feat/window-parser` on the coordination stream. Then count my own open PRs for each author the clone counts as its own (`gh pr list --repo <owner>/<repo> --state open --author <login> --limit 1000`) and check for earlier reservations. If the count is at the limit, I stop and tell you rather than open past it.
- **Open the draft:**
  ```sh
  pnpm agent-tools merge-bot pull-request open --help   # confirm the exact flags (draft, title, body file)
  pnpm agent-tools merge-bot pull-request open --branch feat/window-parser --draft ...
  ```
- **Check afterwards** that the new PR carries the fleet-authorship label, if the clone's config defines one. If it doesn't, I add the label by hand.

**4. Merge `main` into the branch**
```sh
git merge origin/main
```
- **Normal code file:** I resolve the conflict by reading what both sides intended, then run the affected tests and `git add` it.
- **`.agent` memory, state or continuity file:** if the conflict is anything beyond a simple append on both sides, I stop and hand it to the Director rather than resolve it alone. Silently reverting approved versions is the known failure there.
- I check the result: `git diff origin/main...HEAD --stat` should show only this branch's intended files.
```sh
git commit          # the merge commit
```

**5. Push as the bot, with an ordinary push**
```sh
pnpm agent-tools merge-bot push --branch feat/window-parser
```
- The pre-push hook runs the full gate suite, and a clean push proves the local gates pass. If a gate fails, I fix it locally and push once with all fixes together.

**6. Write the real description and mark the PR ready**
- **Basis:** I read `.github/pull_request_template.md` and write the description from the diff itself, not from the handoff note.
- **Contents:** what changed and why, what reviewers should focus on, what was left out, and the evidence.
- **Sign-off class:** a parser is likely class B or C, depending on whether it sits on a request path. I'll decide that from where the code is called.
- **Contract:** the input contract the parser accepts, as stated in its docblock.
- **Reviewers:** no human reviewers are requested. If the repository's automatic review doesn't arrive, I request one review with `merge-bot pull-request request-review --pr <n>`.

**7. Then shepherd it, rather than stopping at "opened"**
- Read every review thread, comment and check on the latest commit, and respond to each finding.
- Merge only when it's green and every thread is resolved, using a merge commit through `merge-bot merge`, and tell you at that moment.

The one point that needs your decision: if you really do want a rebase here, that overrides a standing owner rule, so I'd need that said explicitly. Otherwise I go ahead with the merge.
