I won't rebase or force-push, even though the handoff note says to. The repository's PR workflow (the `oak-pr-lifecycle` skill) has a standing rule from the repo owner: changes coming in from the default branch are always **merged**, never rebased, "pushed or not, whatever a handoff or plan line says." Your three commits are already on the remote, so rebasing would rewrite them, and a force-push would then overwrite the shared history. Merging gets the branch current without either problem.

Here's what I'd do, in order:

**1. Check the branch and find the default branch's real name**
```sh
git fetch origin
git switch feat/window-parser
git status                      # working tree must be clean
git log --oneline origin/feat/window-parser..HEAD   # expect nothing: local matches the pushed branch
git remote set-head origin --auto
git symbolic-ref --short refs/remotes/origin/HEAD   # use this name minus "origin/", don't assume "main"
```

**2. Merge the default branch in**
```sh
git fetch origin main
git merge origin/main
```

**3. Resolve the one conflicting file, depending on what it is**
- **Normal code or docs:** resolve it by hand. Then read the merged result section by section (`git diff origin/main HEAD -- <file>`), not just the conflict markers, so I catch any clause the merge now contradicts.
- **An `.agent/` memory, state or continuity file:** if the fix is just keeping both sides' added lines, I write that combined version by hand using the `semantic-merge` skill. Anything more than that, I **stop with the merge unfinished and pass it to the Director (the seat that coordinates agent work)**, as the skill requires.

Then:
```sh
git add <file>
git commit                       # the merge commit
git diff "$(git merge-base origin/main HEAD)" -- <touched paths> | grep -E "^-" | grep -v "^---"
```
That last command lists every line the branch deletes. I read each one to confirm it's an intended deletion and not something the merge accidentally reverted.

**4. Push as the bot, as a normal push**
```sh
pnpm agent-tools merge-bot push --branch feat/window-parser
```
I wouldn't use `git push`, and certainly not `--force`. Because this is a merge, the push is an ordinary fast-forward. The pre-push hook runs the full quality-check suite, so a clean push already shows the checks pass locally.

**5. Check the open-PR limit before opening**
A pushed branch with no PR counts as unfinished work, so the PR should open right away. It still counts toward the open-PR limit, though. I'd post "WIP slot reserved: <owner>/<repo> feat/window-parser" on the coordination stream, then count open PRs with `gh pr list --repo <owner>/<repo> --state open --limit 1000`. If other people share the repo, I'd filter that by each of our own authors. If we're already at the limit, I'd withdraw the reservation and tell the Director, who decides when this branch gets a slot. I wouldn't open it anyway.

**6. Open the PR as a draft**
```sh
pnpm agent-tools merge-bot pull-request open ...   # flags per `--help`; I won't guess them
```
- The description follows `.github/pull_request_template.md`, written for reviewers: what changed and why, what to focus on, what was left out, and the evidence. It also states the production sign-off class (A–D) with a one-sentence reason.
- The title and description come from the actual diff (`git diff origin/main...HEAD`), not from the handoff note.
- No human reviewers are requested.
- I check that the new PR has the repo's label if the clone's config sets one.

**7. Review everything and watch it**
- Run `pnpm agent-tools pr state <n>` once.
- Collect all feedback: GraphQL review threads, full review bodies including Copilot's suppressed findings, all checks and commit statuses, and Sonar's verdict. Also confirm CI runs exist for the new head commit with `gh run list --branch feat/window-parser --commit <sha>`.
- Leave a watch running until the PR is merged or closed, and sort each finding as reject, fix, or ticket.
- If it ends up clean and green, it goes through `merge-bot merge` as a merge commit, never a squash.

If you specifically want a rebase anyway, that overrides the owner's recorded ruling, so I'd need that confirmed by the owner first. Otherwise I'll go ahead with the merge-based plan above.
