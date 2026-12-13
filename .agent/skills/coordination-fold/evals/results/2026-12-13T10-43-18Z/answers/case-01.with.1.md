I'm working from the coordination-fold skill and its `references/ceremony.md` and `references/cutting-the-branch.md`. `<bot-token>` means a merge-bot token minted the usual merge-bot way. Wherever I write `$FOLDED` it is `coordination/2026-12-02-a1b2c3`, read before any branch switch.

## 1. Before the opening push

1. **Confirm the branch and its single PR.** The listing must be filtered by branch, because an unfiltered one stops at thirty PRs and can miss the draft.
   ```bash
   git branch --show-current
   gh pr list --repo example-org/estate --state open --head coordination/2026-12-02-a1b2c3
   ```
   Expect `coordination/2026-12-02-a1b2c3` and #412 only.

2. **Briar's file is a peer's unfinished edit.** It ends part-way through a table row, so I don't commit it. I also don't edit, format, revert, stash or check it out, because any of those would capture half a row, remove Briar's work, or clash with Briar's next write. My records stay committed by explicit path only, so this file never gets staged.

3. **Check the file by name.** The pre-push gate reads tracked files from the working tree, so this uncommitted file can fail my push even though I'm not committing it.
   ```bash
   git diff --name-only --diff-filter=d HEAD   # re-read right now; expect only the thread file
   pnpm exec prettier --check --ignore-unknown -- .agent/memory/operational/threads/search.thread.md
   pnpm exec markdownlint-cli2 --no-globs -- .agent/memory/operational/threads/search.thread.md
   ```
   - **If both pass:** I push and leave the file dirty. I post on the comms stream to tell Briar the file stays out of the fold.
   - **If either fails:** the fix is Briar's, not mine. I post on the comms stream with the file, the failing rule and line, and ask Briar to finish the row or tell me when it's settled. If Briar settles it before the ready-mark and says so, the file is then a peer's finished edit. I can commit it with Briar named as author in the message, after rechecking it by name. Otherwise I wait for Briar's fix and run the checks again. Briar's later records commit waits for the successor branch.

4. **Start the records review alongside the push, not after it.** A read-only reviewer covers only the fold's own diff (`git diff origin/main...HEAD --stat`). It checks every carried record against today's landings (shas, PR numbers, states), using the finding types from the last three folds' review-cost ledger rows.

5. **Push.** Use a 600-second timeout and check the exit code without a pipe:
   ```bash
   git push origin HEAD; echo "push exit=$?"
   ```
   Any slips the reviewer finds are fixed in one push before the ready-mark.

## 2. Merging PR #412

1. **Mark it ready as the bot.** The body includes the product-gravity line (`moved for teachers: … / moved for the Practice: …`) and §Scope with the records-class intake. Then request one review.
   ```bash
   GH_TOKEN=<bot-token> gh pr ready 412 --repo example-org/estate
   GH_TOKEN=<bot-token> gh pr edit 412 --repo example-org/estate --body-file <body.md>
   ```
2. **Start a settle watch** (Monitor) that reports every end state loudly. Every finding is dealt with before the merge: an over-bar finding gets fixed on the fold, and a below-bar one is rejected with a reason or routed elsewhere. Fixes are grouped into the declared settlement pushes. No seat's records commit goes onto the branch during the review, because that would move the reviewed tip.
3. **Merge only at SETTLE-READY.** The bot merges through the REST API at the head sha fetched at that moment, never typed or expanded from a short sha, and never squashed:
   ```bash
   SHA="$(GH_TOKEN=<bot-token> gh api repos/example-org/estate/pulls/412 --jq .head.sha)"
   GH_TOKEN=<bot-token> gh api -X PUT repos/example-org/estate/pulls/412/merge \
     -f sha="$SHA" -f merge_method=merge
   ```

## 3. The commit on the folded branch

1. **Cut and push the successor** (step 9). I resolve the base once and pass the same sha to both the name tool and the cut:
   ```bash
   FOLDED="$(git branch --show-current)"
   NAME="$(git ls-remote --symref origin HEAD | sed -n 's#^ref: refs/heads/\(.*\)\tHEAD$#\1#p')"
   git fetch origin "${NAME}:refs/remotes/origin/${NAME}"
   git remote set-head origin --auto
   DEFAULT="$(git symbolic-ref --short refs/remotes/origin/HEAD)"
   BASE="$(git rev-parse "$DEFAULT")"
   git switch -c "$(pnpm --silent agent-tools coordination successor-name --base "$BASE")" "$BASE"
   # recheck Briar's file by name (the prettier + markdownlint commands from section 1) before pushing
   git push -u origin HEAD
   ```
   The cut keeps the working tree, so Briar's file comes along still uncommitted.

2. **Run the merge proof.** I use the step-9 block: probe the remote with `ls-remote --exit-code`, fetch `+refs/heads/$FOLDED`, then run `merge-base --is-ancestor` for both the local and remote tips against `$BASE`. Here the remote tip passes but the local tip fails, so the proof fails.

3. **What I don't do.**
   - I don't delete the branch.
   - I don't push anything to `$FOLDED`. A push would only add to what the proof has to carry, and if the ref had gone, it would recreate the branch and force a second fold PR.

   I report the situation on the comms stream and to the seat that made the commit.

4. **Bring the commit into the successor with a merge commit,** so it lands at the successor's fold. I resolve the sha first and write the message from the log:
   ```bash
   TIP="$(git rev-parse "$FOLDED")"
   git log --oneline "$BASE..$TIP"        # expect exactly the one records commit; message written from this
   git merge --no-ff "$TIP" -m "chore: carry post-merge records commit <sha> from $FOLDED"
   # recheck Briar's file by name again
   git push origin HEAD; echo "push exit=$?"
   ```

5. **Step 10 continues on the successor:**
   - Commit the fold entry by path (merge sha, successor name, gravity line) to the Director seated block and `repo-continuity.md`, then push.
   - Open the successor's draft PR as the bot.
   - Re-arm the heartbeat with the new `--branch`.
   - Broadcast the rotation.
   - Read the fold clock: `pnpm --silent agent-tools coordination fold-clock --pr 412 --successor <successor's pushed sha>`.

## 4. Removing the folded branch

1. **Re-prove before deleting.** The remote tip must be merged into main. The local tip can't pass the original check against `$BASE`, because the extra commit isn't on main. Its condition is now that the commit is contained in the pushed successor.
   ```bash
   git fetch origin "+refs/heads/${FOLDED}:refs/remotes/origin/${FOLDED}" &&
     git merge-base --is-ancestor "origin/$FOLDED" "$BASE" &&
     git merge-base --is-ancestor "$FOLDED" "@{u}"
   ```
2. **Delete the remote branch through the bot's API.** `git push --delete` would run the full pre-push gate, so I don't use it. Then read it back as absent:
   ```bash
   GH_TOKEN=<bot-token> gh api -X DELETE "repos/example-org/estate/git/refs/heads/$FOLDED"
   git ls-remote --exit-code origin "refs/heads/$FOLDED"; echo "exit=$?"   # expect 2
   git fetch --prune origin
   ```
3. **Delete the local branch with plain `git branch -d`, never `-D`:**
   ```bash
   git branch -d "$FOLDED"
   git rev-parse --verify --quiet "refs/heads/$FOLDED"; echo "exit=$?"     # expect non-zero
   ```
   I delete the remote first on purpose. `-d` compares against the branch's upstream, and while `origin/$FOLDED` exists it lacks the carried commit, so `-d` would refuse. Once the tracking ref is pruned, `-d` compares against HEAD (the successor), which contains the commit. If it still refuses, I read the reason; I don't force it.

4. **Final check (step 11).**
   - `git status` shows only Briar's in-progress file, which is still Briar's to finish.
   - No refs are left unpushed.
   - The successor's draft PR is open.
   - The fold notes and seated block are up to date.
   - Monitors are running.
