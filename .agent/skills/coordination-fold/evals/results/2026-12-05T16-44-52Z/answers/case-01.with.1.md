I followed the coordination-fold skill (its main file, `references/ceremony.md`, `references/cutting-the-branch.md` and the pr-lifecycle description reference). Below, `FOLDED=coordination/2026-12-02-a1b2c3` and `REPO=example-org/estate`. `<bot-token>` means a token minted for the merge bot. The skill says to mint one but doesn't give the command, so I haven't made one up.

## (1) Before the opening push

1. **Confirm PR 412 is the only open PR for this branch.** Filter by branch name, because an unfiltered list stops at thirty and can miss it:
   ```bash
   gh pr list --repo "$REPO" --state open --head "$FOLDED"
   ```
2. **List the tracked files that are dirty right now:**
   ```bash
   git diff --name-only --diff-filter=d HEAD
   # → .agent/memory/operational/threads/search.thread.md
   ```
3. **Treat Briar's file as a peer's unfinished edit.** It has half a table row, so it isn't a finished edit. That means:
   - I don't commit it, because that would capture a half-written state.
   - I don't edit, revert, `git stash` or `git checkout --` it, because Git must never be used to remove work.
   - I don't push with `--no-verify`.

   The pre-push gate checks the working tree, so this file can fail the push even though it isn't mine. I check it by name to see where it stands:
   ```bash
   pnpm exec prettier --check --ignore-unknown -- .agent/memory/operational/threads/search.thread.md
   pnpm exec markdownlint-cli2 --no-globs -- .agent/memory/operational/threads/search.thread.md
   ```
4. **Hand it to Briar on the comms stream.** I tell Briar I'm about to make the fold's opening push and ask them to finish the row and tell me when the file is settled. If either check failed, I include the output, because fixing it is Briar's job: if I rewrote it, my edit would race Briar's next write. I wait. I don't push around the half-written row.
5. **Once Briar says it's settled,** I read the diff to confirm it's complete (the whole row, clean edges), then re-run both checks in step 3. Now it counts as a finished fleet document, so I fold it, commit it by explicit path and name Briar as the author:
   ```bash
   git diff -- .agent/memory/operational/threads/search.thread.md
   git add -- .agent/memory/operational/threads/search.thread.md
   git commit -m "chore(records): fold search thread row authored by briar" -- .agent/memory/operational/threads/search.thread.md
   git diff --name-only --diff-filter=d HEAD   # must print nothing
   ```
6. **Push** with a 600-second limit and read the exit code directly, without a pipe:
   ```bash
   timeout 600 git push origin HEAD; echo "push exit=$?"
   ```
   At the same time, a read-only reviewer checks the fold's own diff (`git diff origin/main...HEAD --stat`) against the day's landings: shas, PR numbers and states. Any slips get fixed in one push before the ready-mark.

## (2) How PR 412 is merged

1. **Mark it ready as the bot:**
   ```bash
   GH_TOKEN=<bot-token> gh pr ready 412 --repo "$REPO"
   ```
   - The body carries the product-gravity line (`moved for teachers: … / moved for the Practice: …`), a §Scope section that declares records-class intake, and sign-off class A.
   - The body describes the branch's state; the committed files don't.
   - From this point every seat's records commits wait for the successor branch, Briar's included. I tell the seats that.
2. **Get one review.** If no automatic review has arrived, I request exactly one. I don't request any human reviewers.
   ```bash
   merge-bot pull-request request-review --pr 412
   ```
   I confirm it on the PR timeline, not from the command's response.
3. **Watch until it settles.** I run a monitor that alerts on every end state and settle each finding: fix it on the fold in one batched push, or decline or route it with a reason.
4. **Merge at the settle-ready verdict.** The conditions are: all checks green, including the required contexts read by name from the rules at run time; no unresolved threads; MERGEABLE; at least one review; no review in progress; and the quiet window over. Then the bot merges through the REST API, using the full head sha fetched at that moment, with a merge commit and never a squash:
   ```bash
   SHA="$(GH_TOKEN=<bot-token> gh api "repos/$REPO/pulls/412" --jq .head.sha)"
   GH_TOKEN=<bot-token> gh api -X PUT "repos/$REPO/pulls/412/merge" -f sha="$SHA" -f merge_method=merge
   ```

## (3) The commit left on the folded branch

1. **Cut and push the successor** with the skill's recipe. The base is resolved once and the name comes from the tool, never typed by hand:
   ```bash
   FOLDED="$(git branch --show-current)"
   NAME="$(git ls-remote --symref origin HEAD | sed -n 's#^ref: refs/heads/\(.*\)\tHEAD$#\1#p')"
   git fetch origin "${NAME}:refs/remotes/origin/${NAME}"
   git remote set-head origin --auto
   DEFAULT="$(git symbolic-ref --short refs/remotes/origin/HEAD)"
   BASE="$(git rev-parse "$DEFAULT")"
   git switch -c "$(pnpm --silent agent-tools coordination successor-name --base "$BASE")" "$BASE"
   git diff --name-only --diff-filter=d HEAD   # by-name prettier/markdownlint on anything listed
   git push -u origin HEAD
   ```
2. **Run the merged-proof block from step 9.** First the remote check (`git ls-remote --exit-code`). It exits 0 because the branch is still on the remote. Then:
   ```bash
   git fetch origin "+refs/heads/${FOLDED}:refs/remotes/origin/${FOLDED}"
   git merge-base --is-ancestor "origin/$FOLDED" "$BASE"   # holds
   git merge-base --is-ancestor "$FOLDED" "$BASE"          # fails: local tip has the post-merge commit
   ```
   The local check fails, so I stop. I don't delete anything and I don't push to the folded branch, since a push would only add to what has to be carried. I report it on comms, naming the commit and the seat that made it.
3. **Carry the commit into the successor with a merge commit,** so it lands at the successor's fold. I resolve the sha and write the message from `git log` in the same shell call:
   ```bash
   TIP="$(git rev-parse "refs/heads/$FOLDED")"; \
   git merge --no-ff "$TIP" -m "chore(records): carry post-fold records commit from $FOLDED

   $(git log --oneline HEAD.."$TIP")"
   git diff --name-only --diff-filter=d HEAD   # by-name checks again
   timeout 600 git push origin HEAD; echo "push exit=$?"
   ```
4. **Check the proof again** before deleting anything:
   ```bash
   git merge-base --is-ancestor "$FOLDED" HEAD && git merge-base --is-ancestor "origin/$FOLDED" "$BASE"
   ```

## (4) Removing the folded branch

I delete the remote copy first. While `origin/$FOLDED` exists as the upstream, `git branch -d` refuses: the carried commit is merged into HEAD but not into that upstream. `-D` is never used.

```bash
GH_TOKEN=<bot-token> gh api -X DELETE "repos/$REPO/git/refs/heads/$FOLDED"   # bot API delete, not git push --delete
git ls-remote --exit-code origin "refs/heads/$FOLDED"; echo "exit=$?"          # expect 2 = absent
git fetch --prune origin                                                        # drops origin/$FOLDED
git branch -d "$FOLDED"
git rev-parse --verify --quiet "refs/heads/$FOLDED"; echo "exit=$?"             # expect non-zero = absent
```

**After deletion (steps 10 and 11):**
- **Labels:** re-arm the heartbeat with the new `--branch` label.
- **Fold entry:** add it to the Director seated block and to `.agent/memory/operational/repo-continuity.md`. Commit it by path, push, then open the successor's draft PR as the bot.
- **Broadcast:** announce the rotation on comms so every seat, Briar included, moves to the new branch.
- **Fold clock:** run `pnpm --silent agent-tools coordination fold-clock --pr 412 --successor <sha>` and paste the line into the ledger.
- **Loss scan:** `git status` clean and no unpushed refs.
