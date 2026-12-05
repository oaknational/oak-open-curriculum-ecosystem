I followed the coordination-fold skill. There are four phases, in order. The branch is `coordination/2026-12-02-a1b2c3`, called `$FOLDED` below. The default branch is `main`.

## 1. Before the opening push

**Briar's file is a peer's unfinished edit, so I don't touch it.** `search.thread.md` has a half-written table row. That counts as a half-state:
- I don't commit it, edit it, revert it, stash it or "tidy" it.
- I don't fold it into my commits. My records were committed by explicit path, so none of it is in them.

**The file still matters for the push.** The pre-push gate checks tracked files as they sit in the working tree. Even uncommitted, the half-row can fail my push. So I check that file by name right before pushing:

```bash
git diff --name-only --diff-filter=d HEAD        # → .agent/memory/operational/threads/search.thread.md
pnpm exec prettier --check --ignore-unknown -- .agent/memory/operational/threads/search.thread.md
pnpm exec markdownlint-cli2 --no-globs -- .agent/memory/operational/threads/search.thread.md
```

- **If either check fails:** I post on the comms stream asking Briar to finish the row. Briar fixes it, not me, because my rewrite would race Briar's next write. I re-run both checks once Briar says it's done.
- **If Briar then reports the edit is finished** and it reads whole (complete row, clean diff edges): it's now settled fleet work. I can commit it by explicit path with Briar named as author:

  ```bash
  git commit -m "records: fold search thread row (authored by Briar)" -- .agent/memory/operational/threads/search.thread.md
  ```

  Otherwise it stays uncommitted and goes into the successor branch with the rest of the working tree.
- **If the check passes while Briar is still mid-edit**, I push without capturing it. I warn Briar that from the ready-mark onward, records commits wait for the successor branch.

**Running alongside the push gate, not after it:** a read-only reviewer checks the fold's own diff. That diff is `git diff origin/main...HEAD --stat`. The reviewer checks every record against the day's landings (shas, PR numbers, states). Their brief includes the finding classes from the last three folds. Any slips are fixed in one push before the ready-mark.

**The push:** 600s timeout, exit code read directly with no pipe:

```bash
timeout 600 git push origin HEAD; rc=$?; echo "push exit: $rc"
```

## 2. How PR 412 is merged

1. **Mark ready under the bot's identity.** I mint the merge-bot token per merge-bot discipline and export it as `GH_TOKEN`. Then I edit the body and mark it ready. The body has:
   - §Scope, declaring the records-class intake
   - the product-gravity line: `moved for teachers: … / moved for the Practice: …`

   ```bash
   gh pr edit 412 --repo example-org/estate --body-file <fold-body.md>
   gh pr ready 412 --repo example-org/estate
   ```

2. **Arm a settle watch** that alerts on every terminal state.
3. **Wait for settle-ready.** That means:
   - every reported check is green, plus every status context the rules require, read by name at run time
   - zero unresolved threads
   - the PR is MERGEABLE
   - at least one review exists, with none in progress
   - the quiet window has passed

   If nobody has reviewed it, I request a review. Findings above the bar get fixed in batched settlement pushes. Findings below the bar get rejected with a reason, or routed. Nobody pushes records to the branch during review.
4. **Bot REST merge** at the full head sha, fetched at merge time:

```bash
HEAD_SHA="$(gh api repos/example-org/estate/pulls/412 --jq .head.sha)"
gh api -X PUT repos/example-org/estate/pulls/412/merge -f sha="$HEAD_SHA" -f merge_method=merge
```

It uses `merge_method=merge`, never squash.

## 3. The commit on the folded branch

First I cut the successor branch. Its name comes from the tool, and the same sha is used for both the name and the cut:

```bash
FOLDED="$(git branch --show-current)"
NAME="$(git ls-remote --symref origin HEAD | sed -n 's#^ref: refs/heads/\(.*\)\tHEAD$#\1#p')"
git fetch origin "${NAME}:refs/remotes/origin/${NAME}"
git remote set-head origin --auto
DEFAULT="$(git symbolic-ref --short refs/remotes/origin/HEAD)"
BASE="$(git rev-parse "$DEFAULT")"
git switch -c "$(pnpm --silent agent-tools coordination successor-name --base "$BASE")" "$BASE"
git push -u origin HEAD
```

Then I run the merged-proof:

```bash
if git ls-remote --exit-code origin "refs/heads/$FOLDED" > /dev/null; then PROBE=0; else PROBE=$?; fi
# PROBE=0 (branch still on remote):
git fetch origin "+refs/heads/${FOLDED}:refs/remotes/origin/${FOLDED}" &&
  git merge-base --is-ancestor "$FOLDED" "$BASE" &&
  git merge-base --is-ancestor "origin/$FOLDED" "$BASE"
```

**Result:** the remote tip is the merged head, so it passes. The local tip holds the records commit made after the merge, so it fails. When the proof fails:
- **Don't delete anything.** I report the commit on the comms stream and name the seat that made it.
- **Never push to `$FOLDED`.** That would only add to what the proof has to carry.
- **Carry the commit into the successor with a merge commit**, so it lands at the successor's fold. First I re-check any tracked files dirty at that moment by name (the same prettier and markdownlint checks as before):

```bash
git merge --no-ff "$FOLDED" -m "merge: carry post-fold records commit from $FOLDED (authored by <seat>)"
timeout 600 git push origin HEAD; rc=$?; echo "push exit: $rc"
```

Then I re-run the proof against what now contains the commit:

```bash
git merge-base --is-ancestor "$FOLDED" HEAD &&
  git merge-base --is-ancestor "$FOLDED" "origin/$(git branch --show-current)" &&
  git merge-base --is-ancestor "origin/$FOLDED" "$BASE"
```

The local tip can never be an ancestor of `$BASE` now, because the commit isn't on `main`. So this proof checks it against the pushed successor tip instead. The skill's wording ("carry them … and only then delete") supports that reading.

## 4. Removing the folded branch

**Locally**, with plain deletion. The `-d` succeeds because HEAD, the successor, contains the tip:

```bash
git branch -d "$FOLDED"
git show-ref --verify --quiet "refs/heads/$FOLDED"; echo "local exit: $?"   # expect non-zero
```

**On the remote**, with the bot's API delete. I don't use `git push --delete`, because it runs the full pre-push gate:

```bash
gh api -X DELETE "repos/example-org/estate/git/refs/heads/$FOLDED"
git ls-remote --exit-code origin "refs/heads/$FOLDED"; echo "remote exit: $?"   # expect 2
git fetch --prune origin
```

**Then the rest of the rotation:**
1. Re-arm the heartbeat with the new `--branch` label.
2. Append the fold entry (merge sha, successor name, gravity line) to the Director's seated block and to Next Safe Steps in `repo-continuity.md`.
3. Commit that by explicit path and push it.
4. Open the successor's draft PR under the bot.
5. Broadcast the rotation so every seat, Briar included, moves to the new branch. Briar's unfinished file came across with the working tree at the cut.
6. Paste the output of `agent-tools coordination fold-clock --pr 412 --successor <sha>` into the fold's review-cost ledger row.
7. Finish with the loss scan: `git status` clean, no unpushed refs, successor draft open.
