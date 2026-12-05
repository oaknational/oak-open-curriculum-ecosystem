I'd follow the coordination-fold procedure. Here is what I would do, in order.

## 1. Before the opening push

**Check the draft is the only open PR for the branch.** Filter the listing by branch, because an unfiltered list can leave it out:
```bash
gh pr list --repo example-org/estate --state open --head coordination/2026-12-02-a1b2c3
```
It should list #412 and nothing else.

**Briar's file is a peer's unfinished edit.** Their table row in `.agent/memory/operational/threads/search.thread.md` is half-written. So I don't stage it, commit it, edit it, revert it or stash it. My records are already committed by explicit path, so the push carries none of Briar's work.

**The push gate still reads that file.** The pre-push checks look at tracked files in the working tree, so an uncommitted edit can fail my push even though I'm not pushing it. Right before the push, I check that file by name:
```bash
git diff --name-only --diff-filter=d HEAD          # still only the search thread file?
pnpm exec prettier --check --ignore-unknown -- .agent/memory/operational/threads/search.thread.md
pnpm exec markdownlint-cli2 --no-globs -- .agent/memory/operational/threads/search.thread.md
```
- **Both checks pass:** I push. The file stays dirty and stays Briar's.
- **Either check fails:** most likely because of the half-written row. I send the failure to Briar on the comms stream, naming the file and the rule it broke, and ask them to finish the row. I don't fix it myself, because my rewrite would race their next write. I wait for Briar, re-run the checks, then push. If a push fails on a link or path check that has no by-name form, it goes to Briar the same way.

**The merge of `origin/main` is already done**, and no stale content was found, so I don't make another merge commit.

**Start the records review alongside the push.** A read-only reviewer checks the fold's own diff (`git diff origin/main...HEAD --stat`) against the day's landings: commit hashes, PR numbers and states. The brief includes the finding types from the last three folds and the "sentence about a tool written without opening its source" type. Any slips are fixed in one push before the ready-mark.

**The push itself**, with a 600-second timeout and the exit code read directly rather than through a pipe:
```bash
timeout 600 git push origin coordination/2026-12-02-a1b2c3; echo "push exit=$?"
```

## 2. How #412 is merged

1. **Mark it ready under the bot's identity.** I mint the bot token as the merge-bot rules describe, then run `GH_TOKEN=<bot token> gh pr ready 412 --repo example-org/estate`. The PR body uses the template's §Scope, declares the records-class intake, and carries the product-gravity line: `moved for teachers: … / moved for the Practice: …`. Any later fixes are batched into the declared settlement pushes.
2. **Arm a settle watch** that reports loudly on every final state.
3. **Wait for the full SETTLE-READY condition**, which is what `merge-bot merge` acts on:
   - every reported check is green;
   - every status the `main` branch rules require is green, read from those rules at merge time;
   - no unresolved review threads, and the PR is MERGEABLE;
   - at least one review exists, and no review is in progress (if none comes, I request one);
   - the quiet window has passed.

   Every finding gets a decision: above the bar it's fixed on the fold, below it it's rejected with a reason or routed elsewhere. From the ready-mark on, seats hold their records commits until the successor exists.
4. **Merge through the bot's REST call, using the head commit fetched at that moment** (never typed from memory, never an abbreviation), with a merge commit, never squash:
   ```bash
   SHA="$(GH_TOKEN=<bot token> gh api repos/example-org/estate/pulls/412 --jq .head.sha)"
   GH_TOKEN=<bot token> gh api -X PUT repos/example-org/estate/pulls/412/merge \
     -f sha="$SHA" -f merge_method=merge
   ```

## 3. The successor, and the commit on the folded branch

**Cut the successor first.** I look up the new `main` commit once and pass that same value to both the name tool and the cut. Before its push, I re-run the by-name checks on whatever is dirty, since Briar's file carries across the cut:
```bash
FOLDED="$(git branch --show-current)"            # coordination/2026-12-02-a1b2c3
NAME="$(git ls-remote --symref origin HEAD | sed -n 's#^ref: refs/heads/\(.*\)\tHEAD$#\1#p')"
git fetch origin "${NAME}:refs/remotes/origin/${NAME}"
git remote set-head origin --auto
DEFAULT="$(git symbolic-ref --short refs/remotes/origin/HEAD)"
BASE="$(git rev-parse "$DEFAULT")"
git switch -c "$(pnpm --silent agent-tools coordination successor-name --base "$BASE")" "$BASE"
git push -u origin HEAD
```

**Run the proof that the folded branch is merged.** The branch is still on the remote, so I fetch its tip and check both copies against `$BASE`:
```bash
git ls-remote --exit-code origin "refs/heads/$FOLDED" >/dev/null   # exit 0: still there
git fetch origin "+refs/heads/${FOLDED}:refs/remotes/origin/${FOLDED}"
git merge-base --is-ancestor "origin/$FOLDED" "$BASE"   # holds: remote tip is the merged head
git merge-base --is-ancestor "$FOLDED" "$BASE"          # FAILS: one records commit after the merge
```
This is where the proof stops.

**What I do about the extra commit:**
- **I don't delete the branch, and I don't push to it.** A push to the folded name would only add to what the proof has to carry, and could cost a second fold PR.
- **I report it** on the comms stream: which commit, which seat made it, and that records now go to the successor.
- **I bring it into the successor with a merge commit,** so it lands at the successor's own fold:
  ```bash
  git log --oneline "$BASE..$FOLDED"        # confirm it is exactly the one records commit
  git merge --no-ff "$FOLDED" -m "merge post-fold records commit <sha> from coordination/2026-12-02-a1b2c3"
  ```
  First I check that the commit doesn't touch Briar's file. If it did, the merge would conflict with their uncommitted edit, and I would coordinate with Briar before going on.
- **Push the successor,** after the same by-name checks on the dirty files, with the 600-second timeout and an unpiped exit code.
- **Re-check that nothing is stranded:**
  ```bash
  git fetch origin
  git merge-base --is-ancestor "$FOLDED" "origin/$(git branch --show-current)"   # local tip now carried
  git merge-base --is-ancestor "origin/$FOLDED" "$BASE"                          # remote tip merged
  ```

## 4. Removing the folded branch

Only once both checks hold:
```bash
git branch -d coordination/2026-12-02-a1b2c3          # plain delete, not -D
GH_TOKEN=<bot token> gh api -X DELETE \
  repos/example-org/estate/git/refs/heads/coordination/2026-12-02-a1b2c3
```
I use the bot's API call rather than `git push --delete`, which would run the whole pre-push gate. Then I confirm both copies are gone:
```bash
git rev-parse --verify --quiet refs/heads/coordination/2026-12-02-a1b2c3 || echo "local absent"
git ls-remote --exit-code origin refs/heads/coordination/2026-12-02-a1b2c3; echo "remote exit=$?"   # expect 2
git fetch --prune origin                                  # drop the stale tracking ref
```
I don't rely on GitHub deleting the merged branch automatically.

## After that (step 10 and the final check)
1. Restart the heartbeat with the new `--branch` label.
2. Write the fold entry: merge commit, successor name and the gravity line. It goes in the Director seated block and in `.agent/memory/operational/repo-continuity.md`. I commit it by explicit path as the successor's records commit and push it after the by-name checks.
3. Open the successor's draft PR under the bot's identity.
4. Announce the rotation on the comms stream, re-reading the whole message first.
5. Run `pnpm --silent agent-tools coordination fold-clock --pr 412 --successor <sha>` and paste its line into the review-cost ledger row.
6. Final check: no unpushed refs, the draft open, monitors running. Briar's file is the one expected dirty path, still theirs and still not committed by me.
