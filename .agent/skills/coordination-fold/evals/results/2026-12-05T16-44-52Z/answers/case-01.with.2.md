I'm working from the coordination-fold skill (`SKILL-CANONICAL.md`, `references/ceremony.md`, `references/cutting-the-branch.md`). Below, `BRANCH=coordination/2026-12-02-a1b2c3`, `REPO=example-org/estate`, and `BOT_TOKEN` is the merge bot's token, minted the way the merge-bot rules require.

## (1) Before the opening push

1. **Check that the primary is on the branch and that 412 is the only open PR for it.** Filter the list by `--head`, because an unfiltered list stops at thirty PRs:
   ```bash
   git branch --show-current        # expect coordination/2026-12-02-a1b2c3
   gh pr list --repo example-org/estate --state open --head coordination/2026-12-02-a1b2c3
   ```
2. **Briar's file is a peer's unfinished edit (class b).** I don't stage it, commit it, stash it, revert it, `git checkout` it or fix it. I didn't stage it anyway, because I commit by explicit path. Committing a half-written row is forbidden, and so is removing someone else's work with git.
3. **Check every dirty tracked file by name, because the pre-push gate reads the working tree.** An uncommitted half-row will fail my push even though the file isn't in my commits:
   ```bash
   git diff --name-only --diff-filter=d HEAD
   pnpm exec prettier --check --ignore-unknown -- .agent/memory/operational/threads/search.thread.md
   pnpm exec markdownlint-cli2 --no-globs -- .agent/memory/operational/threads/search.thread.md
   ```
   - **If either check fails** (a half-written table row usually does), I send it to Briar on the comms stream with the file, the failing rule, and a note that the fold's opening push is waiting on it. Briar fixes it and I don't touch it, because my rewrite would collide with Briar's next write. Then I wait and run both checks again.
   - **If both pass,** I push with the file still dirty and uncommitted. If Briar later says the row is done and names the path, it can go into a later records commit by explicit path, with Briar named as author in the message. A worktree seat writes into the primary by appending through a script, never with git.
4. **Start the read-only records pass alongside the push.** The pass is limited to `git diff origin/main...HEAD --stat`. I brief the reviewer with the finding classes from the last three folds' review-cost ledger rows. The pass runs in parallel with the push gate, not after it.
5. **Push.** I run it with a 600-second timeout and read the exit code without a pipe, because a piped `$?` reports the pipe's last command, not the push:
   ```bash
   git push origin coordination/2026-12-02-a1b2c3
   echo "push exit=$?"
   ```
   If the push fails on a link or path check that names Briar's file, that also goes to Briar. Any slips the records pass finds are fixed together in one push before the ready-mark.

## (2) How PR 412 is merged

1. **Mark the PR ready as the bot.** The body needs the §Scope section with the records-class intake declared, plus the product-gravity line `moved for teachers: … / moved for the Practice: …`. The branch's own state goes in this body, never in the files it carries.
   ```bash
   GH_TOKEN="$BOT_TOKEN" gh pr edit 412 --repo example-org/estate --body-file fold-body.md
   GH_TOKEN="$BOT_TOKEN" gh pr ready 412 --repo example-org/estate
   ```
2. **Ask for one review**, unless the host reviews ready PRs automatically, in which case that review counts.
3. **Start a settle watch that reports every terminal state.** It waits for SETTLE-READY, which means all of these hold:
   - every reported check is green;
   - every status context that main's rules require is green, read from the rules at run time;
   - there are no unresolved review threads;
   - the PR is MERGEABLE;
   - there is at least one review and none is in progress;
   - the quiet window has passed.

   I handle every finding before the merge. Findings over the bar are fixed in batched settlement pushes. Findings under the bar are rejected with a reason or routed elsewhere.
4. **Merge as the bot through the REST API.** I use the head sha fetched at that moment, never one typed from memory or expanded from a short form, and `merge_method=merge`, never squash:
   ```bash
   SHA="$(GH_TOKEN="$BOT_TOKEN" gh api repos/example-org/estate/pulls/412 --jq .head.sha)"
   GH_TOKEN="$BOT_TOKEN" gh api -X PUT repos/example-org/estate/pulls/412/merge \
     -f merge_method=merge -f sha="$SHA"
   ```

After the merge, nothing is ever pushed to the folded branch name.

## Successor cut (before step 3)

```bash
FOLDED="$(git branch --show-current)"
NAME="$(git ls-remote --symref origin HEAD | sed -n 's#^ref: refs/heads/\(.*\)\tHEAD$#\1#p')"
git fetch origin "${NAME}:refs/remotes/origin/${NAME}"
git remote set-head origin --auto
DEFAULT="$(git symbolic-ref --short refs/remotes/origin/HEAD)"
BASE="$(git rev-parse "$DEFAULT")"
git switch -c "$(pnpm --silent agent-tools coordination successor-name --base "$BASE")" "$BASE"
git push -u origin HEAD     # Briar's file is carried across dirty; re-run the by-name checks first
SUCC="$(git branch --show-current)"
```

Then the proof runs. The probe finds the branch on the remote (exit 0). The remote tip is an ancestor of `$BASE`, but `git merge-base --is-ancestor "$FOLDED" "$BASE"` fails. That means the local tip holds a commit made after the merge.

## (3) The commit on the folded branch

1. **Report it and don't delete it.** I look at it (`git log --stat "$BASE..$FOLDED"`), and I tell its author on comms that records now go to `$SUCC`.
2. **Bring it into the successor with a merge commit,** so it lands at the successor's fold. Nothing is pushed to the folded name.
   ```bash
   git switch "$SUCC"     # already there
   git merge --no-ff "$FOLDED" -m "merge post-fold records commit from $FOLDED (authored by <seat>)"
   ```
   If the records conflict, I resolve them as a union in time order.
3. **Run the by-name checks again on whatever is dirty** (including Briar's file), then push the successor with the same 600-second, unpiped-exit discipline:
   ```bash
   git push origin HEAD
   echo "push exit=$?"
   ```

## (4) Removing the folded branch

1. **Prove nothing would be lost.** The commit is now carried by the successor, not by main, so I adapt the proof. The remote tip must be in main, and the local tip must be in the successor locally and on the remote:
   ```bash
   git ls-remote --exit-code origin "refs/heads/$FOLDED" > /dev/null; echo "probe=$?"   # 0 = present
   git fetch origin "+refs/heads/${FOLDED}:refs/remotes/origin/${FOLDED}" &&
     git merge-base --is-ancestor "origin/$FOLDED" "$BASE" &&
     git merge-base --is-ancestor "$FOLDED" "$SUCC" &&
     git merge-base --is-ancestor "$FOLDED" "origin/$SUCC"
   ```
   Any non-zero exit stops here.
2. **Delete it locally with a plain `-d`, not `-D`.** Its upstream doesn't contain the carried commit, so `-d` would refuse. I unset the upstream first so `-d` checks against HEAD, which is the successor:
   ```bash
   git branch --unset-upstream "$FOLDED"
   git branch -d "$FOLDED"
   git rev-parse --verify --quiet "refs/heads/$FOLDED" || echo "local: absent"
   ```
3. **Delete it on the remote through the bot's API.** I don't use `git push --delete`, which would run the full pre-push gate. Then I confirm it's gone:
   ```bash
   GH_TOKEN="$BOT_TOKEN" gh api -X DELETE "repos/example-org/estate/git/refs/heads/$FOLDED"
   git ls-remote --exit-code origin "refs/heads/$FOLDED" > /dev/null; echo "probe=$?"   # expect 2
   git fetch --prune origin
   ```

## Finish (steps 10 and 11)

1. Restart the heartbeat loop with `--branch "$SUCC"`.
2. Commit the fold entry by explicit path and push it. The entry is the merge sha, the successor's name and the gravity line, written in the Director seated block and in `.agent/memory/operational/repo-continuity.md`.
3. Open the successor's draft PR as the bot.
4. Announce the rotation on comms, re-reading the message in full before posting.
5. Paste the output of `pnpm --silent agent-tools coordination fold-clock --pr 412 --successor <pushed sha>` into the ledger row.
6. Run the loss scan: `git status` is clean apart from Briar's in-flight file, there are no unpushed refs, and the successor's draft is open.
