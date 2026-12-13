I loaded the coordination-fold skill and read its ceremony and branch-cutting references. I haven't run anything. This is the sequence I would follow. `<bot-token>` is the merge bot's minted token. The skill says to mint it "per merge-bot discipline" but doesn't give the command, so I haven't made one up.

## (1) Before the opening push

1. **Confirm 412 is the branch's only open PR.** Filter by head, because an unfiltered listing can leave the draft out:
   ```bash
   gh pr list --repo example-org/estate --state open --head coordination/2026-12-02-a1b2c3
   ```
2. **Treat Briar's file as a peer's possible mid-edit (class b).** A table row that is only partly written is not a finished edit. So I don't stage it, and I don't edit, revert, stash or delete it. My records are already committed by explicit path and this file stays out of them.
3. **Check every dirty tracked file by name.** The pre-push gate reads the working tree, so an uncommitted edit fails the push no matter who made it:
   ```bash
   git diff --name-only --diff-filter=d HEAD        # → .agent/memory/operational/threads/search.thread.md
   pnpm exec prettier --check --ignore-unknown -- .agent/memory/operational/threads/search.thread.md
   pnpm exec markdownlint-cli2 --no-globs -- .agent/memory/operational/threads/search.thread.md
   ```
   - **If either check fails** (likely with a half-written table row): I post on the comms stream that the file blocks the fold's push and ask Briar to finish the row. Only Briar fixes it, because my rewrite would race their next write. Briar writes into the primary with an append-mode script, runs no git here, and tells me the path when done. Then I check the file again.
   - **If both checks pass:** I push and leave the file uncommitted.
   - **If Briar finishes before the PR is marked ready:** I can commit the file by pathspec and name Briar as author in the message (e.g. `git commit -m "records: search thread row (authored by Briar)" -- .agent/memory/operational/threads/search.thread.md`). Otherwise it waits for the successor branch, which carries it over because the cut keeps the working tree.
4. **Push**, with a 600-second limit and the exit code read directly, not through a pipe:
   ```bash
   timeout 600 git push origin coordination/2026-12-02-a1b2c3; echo "push exit=$?"
   ```
5. **Run the records pass alongside the push's checks, not after them.** A read-only reviewer covers only the fold's own diff (`git diff origin/main...HEAD --stat`). Their brief includes the finding types from the last three folds' review-cost ledger rows. Any slips are fixed in one push before the ready-mark.

## (2) How PR 412 is merged

1. **Mark the PR ready under the bot identity.** The body carries:
   - the product-gravity line `moved for teachers: … / moved for the Practice: …`
   - §Scope with the records-class intake declared
   ```bash
   GH_TOKEN=<bot-token> gh pr edit 412 --repo example-org/estate --body-file <body.md>
   GH_TOKEN=<bot-token> gh pr ready 412 --repo example-org/estate
   ```
2. **Start a settle watch** that reports loudly on every terminal state, and request one review.
3. **Deal with every finding before the merge.** Findings over the bar are fixed in batched settlement pushes. Findings below it are rejected with a reason or routed elsewhere. From the ready-mark on, other seats' records commits wait for the successor branch.
4. **When the PR is SETTLE-READY**, the bot merges it through the REST API. The full head sha is fetched at merge time, and the method is merge, never squash:
   ```bash
   HEAD_SHA="$(GH_TOKEN=<bot-token> gh api repos/example-org/estate/pulls/412 --jq .head.sha)"
   GH_TOKEN=<bot-token> gh api -X PUT repos/example-org/estate/pulls/412/merge \
     -f sha="$HEAD_SHA" -f merge_method=merge
   ```
   SETTLE-READY means:
   - every reported check is green
   - every status context the rules require is green by name
   - no unresolved threads
   - the PR is MERGEABLE
   - at least one review, and none in progress
   - the quiet window has passed

## (3) The records commit on the folded branch

1. **Cut and push the successor.** The default branch is resolved once, and the same sha is used to mint the name and to cut the branch:
   ```bash
   FOLDED="$(git branch --show-current)"
   NAME="$(git ls-remote --symref origin HEAD | sed -n 's#^ref: refs/heads/\(.*\)\tHEAD$#\1#p')"
   git fetch origin "${NAME}:refs/remotes/origin/${NAME}"
   git remote set-head origin --auto
   DEFAULT="$(git symbolic-ref --short refs/remotes/origin/HEAD)"
   BASE="$(git rev-parse "$DEFAULT")"
   git switch -c "$(pnpm --silent agent-tools coordination successor-name --base "$BASE")" "$BASE"
   # repeat the by-name prettier/markdownlint check on any dirty tracked file (e.g. Briar's)
   timeout 600 git push -u origin HEAD; echo "push exit=$?"
   ```
2. **The merge proof fails.** The remote folded branch still exists, and `git merge-base --is-ancestor "$FOLDED" "$BASE"` fails because of the commit made after the merge. That means the folded branch holds work, so **I don't delete it.** I report it on the comms stream to the seat that made the commit, and say that records now go to the successor.
3. **Nothing is pushed to the folded branch's name.** A push there would only add to what has to be carried.
4. **Bring the commit into the successor with a merge commit**, so it lands when the successor folds. I write the message after reading exactly what is being brought in:
   ```bash
   FOLDED_SHA="$(git rev-parse "$FOLDED")"
   git log --oneline "$BASE..$FOLDED_SHA"          # read, then write the message from this
   git merge --no-ff "$FOLDED_SHA" -m "chore: carry post-fold records commit from $FOLDED into successor"
   # by-name prettier/markdownlint check on any dirty tracked file
   timeout 600 git push origin HEAD; echo "push exit=$?"
   ```

## (4) Removing the folded branch

1. **Prove nothing will be lost:**
   - the remote folded tip is contained in the merged default branch
   - the local tip is contained in the successor, and the successor is pushed
   ```bash
   git fetch origin "+refs/heads/${FOLDED}:refs/remotes/origin/${FOLDED}" &&
     git merge-base --is-ancestor "origin/$FOLDED" "$BASE" &&
     git merge-base --is-ancestor "$FOLDED" HEAD &&
     git merge-base --is-ancestor "$FOLDED" "origin/$(git branch --show-current)" ||
     echo "STOP: proof failed"
   ```
2. **Delete the remote branch with the bot's API call**, not `git push --delete`, which runs the full pre-push gate. Then read it back as gone:
   ```bash
   GH_TOKEN=<bot-token> gh api -X DELETE "repos/example-org/estate/git/refs/heads/$FOLDED"
   git ls-remote --exit-code origin "refs/heads/$FOLDED"; echo "probe=$?"   # expect 2
   git fetch --prune origin
   ```
3. **Delete the local branch with a plain `-d`.** I unset its upstream first, because `-d` otherwise checks against the old remote branch (which lacks the carried commit) and would refuse. Without the upstream it checks against HEAD (the successor), which contains everything. I don't force it:
   ```bash
   git branch --unset-upstream "$FOLDED" 2>/dev/null
   git branch -d "$FOLDED"
   git rev-parse --verify --quiet "refs/heads/$FOLDED" || echo "local absent"
   ```

## After that: step 10 and the final check

- Re-start the heartbeat with the new `--branch` label.
- Commit the fold entry as the successor's records commit and push it. The entry holds the merge sha, the successor's name and the gravity line, and goes in the Director seated block and under Next Safe Steps in `.agent/memory/operational/repo-continuity.md`.
- Open the successor's draft PR under the bot identity.
- Announce the rotation on the comms stream.
- Read the fold's timing with `pnpm --silent agent-tools coordination fold-clock --pr 412 --successor <sha>` and paste it into the review-cost ledger row.
- Finish with a loss scan:
  - `git status` is clean, apart from Briar's file if they haven't finished it
  - no unpushed refs
  - the successor's draft PR is open
