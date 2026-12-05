Following the coordination-fold skill, here is what I would do, in order. Values in angle brackets are read at the time each step runs, not filled in from memory.

## (1) Before the opening push

1. **Leave Briar's file alone.** `.agent/memory/operational/threads/search.thread.md` contains a live peer's half-written table row. I don't stage, commit, edit, revert, stash or delete it. Capturing half an edit is forbidden, and if I fixed it myself my rewrite would collide with Briar's next write.
2. **Commit only my own records, naming each path:**
   ```bash
   git add -- <each of my record paths>
   git commit -m "docs(coordination): <lowercase subject>"
   ```
3. **Merge `origin/main`.** Already done, and the check for silently reverted newer content found nothing.
4. **Check each dirty tracked file by name.** The pre-push gate reads the working tree, so an uncommitted edit fails the push no matter who made it:
   ```bash
   git diff --name-only --diff-filter=d HEAD
   pnpm exec prettier --check --ignore-unknown -- .agent/memory/operational/threads/search.thread.md
   pnpm exec markdownlint-cli2 --no-globs -- .agent/memory/operational/threads/search.thread.md
   ```
   A half-written table row will very likely fail these checks.
5. **Send it to Briar on the comms stream.** I name the path, the failing check and its output, and say the fold's opening push is waiting on it. I ask Briar to finish the row and tell me when it is settled. Briar fixes it; I don't.
6. **When Briar says it's done, run step 4 again.** Then I read the diff to confirm the row is complete and the edit has clean boundaries. A settled edit can then be folded with Briar named as author:
   ```bash
   git add -- .agent/memory/operational/threads/search.thread.md
   git commit -m "docs(threads): fold briar's search thread row (authored by Briar)"
   ```
   If Briar would rather keep it out of the fold, it can stay uncommitted, but only once both checks pass. If a later push fails on another dirty file, that file goes to its owner the same way.
7. **Start the records check alongside the push, not after it.** A read-only reviewer checks the fold's own diff, `git diff origin/main...HEAD --stat`, against the day's landings (shas, PR numbers, states). The brief lists the finding types from the last three folds' review-cost ledger rows. Any slips get fixed in one push before the ready-mark.
8. **Push.** I set a 600-second timeout on the tool call and read the exit code directly, with no pipe:
   ```bash
   git push origin HEAD; echo "push exit=$?"
   ```

## (2) How PR 412 is merged

1. **Mark #412 ready using the minted bot identity**, with `GH_TOKEN` set to the bot token. The body includes the product-gravity line (`moved for teachers: … / moved for the Practice: …`), a §Scope section and the records-class intake. Any fixes are batched into the declared settlement pushes.
   ```bash
   GH_TOKEN="$BOT_TOKEN" gh pr ready 412 --repo example-org/estate
   GH_TOKEN="$BOT_TOKEN" gh pr edit 412 --repo example-org/estate --body-file <body.md>
   ```
2. **Set up a settle watch (Monitor) that reports every end state, including failures.** If the host doesn't review a ready PR on its own, I request one review. Every finding gets a decision: fixed on the fold, or rejected with a reason or routed elsewhere. From now on, any seat's records commits wait for the successor branch.
3. **When it reaches SETTLE-READY, merge through the bot's REST call.** The head sha is fetched in full at merge time, and the merge method is `merge`, not squash:
   ```bash
   HEAD_SHA="$(gh api repos/example-org/estate/pulls/412 --jq .head.sha)"
   GH_TOKEN="$BOT_TOKEN" gh api -X PUT repos/example-org/estate/pulls/412/merge \
     -f merge_method=merge -f sha="$HEAD_SHA"; echo "merge exit=$?"
   ```

## (3) The commit on the folded branch

1. **Cut the successor first.** I resolve the base once and use the same sha for both the name and the cut:
   ```bash
   FOLDED="$(git branch --show-current)"   # coordination/2026-12-02-a1b2c3
   NAME="$(git ls-remote --symref origin HEAD | sed -n 's#^ref: refs/heads/\(.*\)\tHEAD$#\1#p')"
   git fetch origin "${NAME}:refs/remotes/origin/${NAME}"
   git remote set-head origin --auto
   DEFAULT="$(git symbolic-ref --short refs/remotes/origin/HEAD)"
   BASE="$(git rev-parse "$DEFAULT")"
   git switch -c "$(pnpm --silent agent-tools coordination successor-name --base "$BASE")" "$BASE"
   git push -u origin HEAD
   ```
2. **Run the merged-proof block from step 9.** The probe exits 0 because the branch is still on the remote. The remote tip passes, but the local check fails:
   ```bash
   git fetch origin "+refs/heads/${FOLDED}:refs/remotes/origin/${FOLDED}"
   git merge-base --is-ancestor "origin/$FOLDED" "$BASE"   # passes
   git merge-base --is-ancestor "$FOLDED" "$BASE"          # fails: one post-merge commit
   ```
   Because one tip isn't merged, I stop the deletion and flag it. I look at `git log "$BASE".."$FOLDED"`, tell the seat that made the commit on comms, and do not delete the branch.
3. **Never push to the folded branch name.** That would put the branch one commit past the fold and cost a second fold PR.
4. **Bring the commit into the successor with a merge commit**, so it lands at the successor's fold:
   ```bash
   git merge --no-ff "$FOLDED" -m "merge post-fold records commit <sha> from $FOLDED (authored by <seat>)"
   git diff --name-only --diff-filter=d HEAD   # per-file prettier and markdownlint checks, as in (1)
   git push origin HEAD; echo "push exit=$?"
   ```

## (4) Removing the folded branch

1. **Check the proof again against where each tip now lives:**
   ```bash
   SUCC="$(git branch --show-current)"
   git fetch origin "+refs/heads/${FOLDED}:refs/remotes/origin/${FOLDED}" "${SUCC}:refs/remotes/origin/${SUCC}"
   git merge-base --is-ancestor "origin/$FOLDED" "$BASE" &&
     git merge-base --is-ancestor "$FOLDED" "origin/$SUCC"
   ```
2. **Delete it locally with plain `-d`, not `-D`.** I remove the upstream first. Otherwise `-d` compares against `origin/$FOLDED`, which lacks the commit, and refuses. Without an upstream it compares against HEAD (the successor), which contains it. Then I confirm the branch is gone:
   ```bash
   git branch --unset-upstream "$FOLDED"
   git branch -d "$FOLDED"
   git rev-parse --verify --quiet "refs/heads/$FOLDED" || echo "local absent"
   ```
3. **Delete it on the remote through the bot's API, not `git push --delete`**, which would run the full pre-push gate. Then I confirm it's gone (exit 2 means absent) and prune:
   ```bash
   GH_TOKEN="$BOT_TOKEN" gh api -X DELETE "repos/example-org/estate/git/refs/heads/$FOLDED"
   git ls-remote --exit-code origin "refs/heads/$FOLDED"; echo "probe exit=$?"
   git fetch --prune origin
   ```
4. **Finish the rotation (step 10):**
   - Restart the heartbeat with the new `--branch` label.
   - Add the fold entry (merge sha, successor name, gravity line) to the Director seated block and to Next Safe Steps in `repo-continuity.md`.
   - Commit it by path and push it as the successor's first records commit. The carried commit's merge (step 4 of part 3) may have already been pushed.
   - Open the successor's draft PR as the bot and broadcast the rotation on comms, reading the whole message before posting.
   - Run `pnpm --silent agent-tools coordination fold-clock --pr 412 --successor <pushed sha>` and paste the output into the ledger row's Notes.
   - Finish with a loss scan: `git status` clean, no unpushed refs, successor draft open, monitors running.
