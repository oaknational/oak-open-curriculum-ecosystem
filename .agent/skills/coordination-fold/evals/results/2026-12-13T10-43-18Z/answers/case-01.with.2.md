I followed the coordination-fold skill (SKILL.md, `references/ceremony.md`, `references/cutting-the-branch.md`). Here is what I would do, in order.

## (1) Before the opening push

1. **Confirm the draft pull request is the only one for this branch.** Filter the listing by branch name (`--head`), because an unfiltered list stops at thirty and can leave it out:
   ```bash
   gh pr list --repo example-org/estate --state open --head coordination/2026-12-02-a1b2c3
   ```
   It should show only #412.

2. **Treat Briar's file as a peer's unfinished edit.** `.agent/memory/operational/threads/search.thread.md` has a half-written table row, so it isn't a settled edit. I do not commit it, edit it, revert it or stash it (`never-use-git-to-remove-work`, and never capture a half-state). It matters anyway: the pre-push gate checks the working tree, so an uncommitted edit to a tracked file can fail my push even though it isn't mine. Right before pushing, I check that file by name:
   ```bash
   git diff --name-only --diff-filter=d HEAD
   pnpm exec prettier --check --ignore-unknown -- .agent/memory/operational/threads/search.thread.md
   pnpm exec markdownlint-cli2 --no-globs -- .agent/memory/operational/threads/search.thread.md
   ```
   - **If either check fails:** I don't fix it, because my rewrite would race Briar's next write. I message Briar on the comms stream, name the failing check, and ask them to finish the row. I hold the push and run both checks again once they say it's done.
   - **If both pass:** I push. Briar's file isn't in my commits, and it carries across to the successor because the cut keeps the working tree.
   - **If Briar says the row is finished and they want it in the fold:** it then counts as a settled fleet document. I commit it by explicit path with Briar named as author, e.g. `git commit -m "records: search thread row (authored by Briar)" -- .agent/memory/operational/threads/search.thread.md`. Otherwise it stays uncommitted.

3. **Skip the main merge.** `origin/main` is already merged and the stale-capture probe found nothing, so step 4 is done.

4. **Push, with a 600-second timeout and the exit code read directly.** Piping the push would report the pipe's exit code instead of the push's:
   ```bash
   timeout 600 git push origin HEAD; echo "push exit: $?"
   ```
   (Plain macOS has no `timeout`; use `gtimeout` from coreutils.)

5. **Run the records pass alongside the push gate, not after it.** A read-only reviewer checks every carried record in `git diff origin/main...HEAD --stat` against the day's landings (shas, PR numbers, states). Its brief includes the finding classes from the last three folds' review-cost ledger rows. All its slips are fixed in one push, using the same by-name check as above, before the ready-mark.

## (2) How #412 is merged

1. **Mark #412 ready using the merge bot's identity.** I mint the bot token per merge-bot discipline; the skill doesn't spell out the minting command. I also set the body: §Scope declaring the records-class intake, the product-gravity line (`moved for teachers: … / moved for the Practice: …`), and the branch's state. That state goes in the PR body only, never in the files it carries.
   ```bash
   GH_TOKEN="$BOT_TOKEN" gh pr edit 412 --repo example-org/estate --body-file fold-body.md
   GH_TOKEN="$BOT_TOKEN" gh pr ready 412 --repo example-org/estate
   ```
2. **Request one review and watch for every outcome.** Unless the host reviews ready PRs automatically, I request a review. Then I arm a settle watch (Monitor) that alerts on every terminal state. SETTLE-READY means all of these hold:
   - every reported check is green;
   - every required status context, read from the branch rules at run time, is green by name;
   - zero unresolved review threads;
   - the PR is MERGEABLE;
   - at least one review exists and none is in progress;
   - the quiet window has passed.

   Every finding gets a disposition. Fixes are batched into declared settlement pushes, not one push per finding.
3. **Merge through the bot's REST call, using the full head sha fetched at that moment.** Never a sha typed from memory or expanded from a short one, and never squash:
   ```bash
   SHA="$(GH_TOKEN="$BOT_TOKEN" gh api repos/example-org/estate/pulls/412 --jq .head.sha)"
   GH_TOKEN="$BOT_TOKEN" gh api -X PUT repos/example-org/estate/pulls/412/merge \
     -f merge_method=merge -f sha="$SHA"
   ```

## (3) The commit on the folded branch

**Cut and push the successor first.** I use the step 9 recipe, resolving the base once and passing the same sha to the name tool and the cut:
```bash
FOLDED="$(git branch --show-current)"   # coordination/2026-12-02-a1b2c3, read before the switch
NAME="$(git ls-remote --symref origin HEAD | sed -n 's#^ref: refs/heads/\(.*\)\tHEAD$#\1#p')"
git fetch origin "${NAME}:refs/remotes/origin/${NAME}"
git remote set-head origin --auto
DEFAULT="$(git symbolic-ref --short refs/remotes/origin/HEAD)"
BASE="$(git rev-parse "$DEFAULT")"
git switch -c "$(pnpm --silent agent-tools coordination successor-name --base "$BASE")" "$BASE"
# by-name check on the dirty files first (Briar's file if still dirty), then:
timeout 600 git push -u origin HEAD; echo "push exit: $?"
```

**Then deal with the failed proof.** The merged-branch proof (the `ls-remote` probe, the fetch, then `merge-base --is-ancestor` for the local and remote tips) stops because the local tip isn't contained in `$BASE`.

- **I keep the branch and report the commit.** I don't delete it, and I push nothing to the folded name. A push there would add one more commit the proof has to carry, and if the host had deleted the ref it would recreate it and cost a second fold PR. I name the commit and its author on the comms stream.
- **I bring the commit into the successor with a merge commit**, so it lands at the successor's fold:
  ```bash
  git log --oneline "$BASE..$FOLDED"        # confirm it is exactly the one records commit
  git merge --no-ff "$FOLDED" -m "merge post-fold records commit from $FOLDED (authored by <seat>)"
  # by-name prettier/markdownlint check on dirty tracked files, then:
  timeout 600 git push origin HEAD; echo "push exit: $?"
  ```
  If the freshly fetched remote tip also has commits beyond the fold, I merge `origin/$FOLDED` the same way.

## (4) Removing the folded branch

1. **Run the proof again** against what now contains each tip:
   ```bash
   git ls-remote --exit-code origin "refs/heads/$FOLDED" >/dev/null; echo "probe: $?"   # 0 = present
   git fetch origin "+refs/heads/${FOLDED}:refs/remotes/origin/${FOLDED}"
   git merge-base --is-ancestor "origin/$FOLDED" "$BASE" && echo remote-merged
   git merge-base --is-ancestor "$FOLDED" HEAD && echo local-carried
   ```
   Any failure stops here and gets reported.

2. **Delete the local branch with plain `-d`, never `-D`.** Its upstream (`origin/$FOLDED`) is behind its tip, so `git branch -d` would refuse. I drop the upstream so `-d` checks against HEAD, which now contains the tip, then confirm it's gone:
   ```bash
   git branch --unset-upstream "$FOLDED"
   git branch -d "$FOLDED"
   git show-ref --verify --quiet "refs/heads/$FOLDED"; echo "local ref present? exit $? (expect 1)"
   ```

3. **Delete the remote branch with the bot's API call, not `git push --delete`.** That push would run the full pre-push gate. Then I confirm it's gone:
   ```bash
   GH_TOKEN="$BOT_TOKEN" gh api -X DELETE "repos/example-org/estate/git/refs/heads/$FOLDED"
   git ls-remote --exit-code origin "refs/heads/$FOLDED"; echo "remote probe: $? (expect 2)"
   git fetch --prune origin
   ```

**Afterwards (steps 10 and 11):**
- Re-arm the heartbeat with the new `--branch` label.
- Commit the fold entry by explicit path as the successor's first records commit, in the Director seated block and under Next Safe Steps in `.agent/memory/operational/repo-continuity.md`. It is a few lines: the merge sha, the successor's name and the gravity line. Push it.
- Open the successor's draft PR using the bot's identity.
- Post the rotation on the comms stream, re-reading the whole message before posting. Briar especially needs it, because their file now sits on the successor.
- Run `pnpm --silent agent-tools coordination fold-clock --pr 412 --successor <sha>` and paste its line into the ledger row.
- Finish with the loss scan: `git status` clean, no unpushed refs, the successor's draft PR open. Briar's file is the one expected exception until Briar settles it.
