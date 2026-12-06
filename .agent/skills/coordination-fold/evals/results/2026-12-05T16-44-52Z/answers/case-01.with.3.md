I can't run anything here, so this is the exact sequence I would follow. It comes from the coordination-fold skill and its `references/ceremony.md` and `references/cutting-the-branch.md`. `R=example-org/estate`. `F=coordination/2026-12-02-a1b2c3` is the branch being folded.

## (1) Before the opening push

**Briar's file belongs to Briar, and Briar is in the middle of editing it.** The table row in `.agent/memory/operational/threads/search.thread.md` is unfinished. That makes it a peer's in-progress edit (class b). So I don't stage, commit, edit, revert, stash or `checkout --` it. The fold never captures a half-finished edit and never removes anyone's work. It isn't in my commits, so it doesn't go into the fold.

**It can still block my push.** The pre-push gate checks the working tree, so a dirty tracked file can fail the push no matter who is editing it. Right before the push I check each dirty file by name:

```bash
git diff --name-only --diff-filter=d HEAD          # → .agent/memory/operational/threads/search.thread.md
pnpm exec prettier --check --ignore-unknown -- .agent/memory/operational/threads/search.thread.md
pnpm exec markdownlint-cli2 --no-globs -- .agent/memory/operational/threads/search.thread.md
```

- **If either check fails** (an unfinished table row often fails MD055/MD056 or prettier's table formatting), I send it to Briar on the comms stream. I name the file and paste the failing output. I don't fix it myself, because my rewrite would race Briar's next write. Once Briar says the row is finished, I run both checks again, and I push only when they pass.
- **If both pass**, I push. I also tell Briar the file isn't part of the fold. When the row is finished, Briar names the path to me (worktree seats don't run git in the primary). If that happens before the ready-mark, I check that the edit reads complete and commit it by explicit path, with Briar credited as author. Once PR 412 is under review, Briar's record waits for the successor branch.

The records review runs alongside the push's gate, not after it. A read-only reviewer checks `git diff origin/main...HEAD --stat` against the day's landings, and any slips are fixed in one push before the ready-mark.

The push itself has a 600-second tool timeout and no pipe, so the exit code is the push's own:

```bash
git push origin HEAD; echo "push exit=$?"
```

## (2) How PR 412 is merged

Merge only on the SETTLE-READY verdict: every check green, MERGEABLE, at least one review, zero unresolved threads, quiet window elapsed. The bot merges through the REST API, using the head sha fetched at merge time (never typed or expanded from a short form), with `merge_method=merge` (never squash):

```bash
export GH_TOKEN="<freshly minted merge-bot token>"
HEAD_SHA="$(gh api repos/$R/pulls/412 --jq .head.sha)"
gh api -X PUT repos/$R/pulls/412/merge -f sha="$HEAD_SHA" -f merge_method=merge
```

## (3) The commit on the folded branch

Then I cut the successor and run the "is it merged?" check, using the ceremony's step 9 blocks as written:

```bash
FOLDED="$(git branch --show-current)"
NAME="$(git ls-remote --symref origin HEAD | sed -n 's#^ref: refs/heads/\(.*\)\tHEAD$#\1#p')"
git fetch origin "${NAME}:refs/remotes/origin/${NAME}"
git remote set-head origin --auto
DEFAULT="$(git symbolic-ref --short refs/remotes/origin/HEAD)"
BASE="$(git rev-parse "$DEFAULT")"
git switch -c "$(pnpm --silent agent-tools coordination successor-name --base "$BASE")" "$BASE"
SUCC="$(git branch --show-current)"
# (check each dirty tracked file by name with prettier/markdownlint again, as in (1))
git push -u origin HEAD
```

The check finds the folded branch on the remote, and `git merge-base --is-ancestor "$FOLDED" "$BASE"` fails. The local tip holds one commit that isn't merged. So:

1. **I don't delete it, and I push nothing to the folded branch.** A push there would recreate it one commit past the fold and cost a second fold PR.
2. **I report it to the comms stream and to you:**
   ```bash
   git log --stat "$BASE..$FOLDED"
   ```
   The message names the commit and the seat that made it.
3. **I bring it into the successor with a merge commit,** so it lands at the successor's own fold. I resolve the tip first and write the message from that resolved tip:
   ```bash
   TIP="$(git rev-parse "$FOLDED")"
   git log --oneline "$BASE..$TIP"
   git merge --no-ff "$TIP" -m "chore: carry post-merge records commit from $FOLDED"
   ```
   Then I run the same by-name checks and push to the successor (`git push origin HEAD; echo "push exit=$?"`). Then come the step 10 jobs:
   - commit and push the fold entry by explicit path;
   - open the successor's draft PR under the bot identity;
   - re-arm the heartbeat with the new branch label;
   - broadcast the rotation;
   - run `fold-clock --pr 412 --successor <sha>`.

## (4) Removing the folded branch

I run the check again right before deleting. This step is my adaptation, not the skill's wording. The local tip now has to be contained in the pushed successor, and the remote tip has to be contained in the default branch:

```bash
git fetch origin "+refs/heads/${F}:refs/remotes/origin/${F}" "${SUCC}:refs/remotes/origin/${SUCC}" &&
  git merge-base --is-ancestor "$F" "origin/$SUCC" &&
  git merge-base --is-ancestor "origin/$F" "$BASE"
```

If that exits 0, I delete the branch.

**Local:** a plain delete, not `-D`. I clear the upstream first. Otherwise `-d` checks against `origin/$F`, which doesn't have the carried commit, and refuses. Without an upstream it checks against HEAD, the successor, which does.

```bash
git branch --unset-upstream "$F"
git branch -d "$F"
git rev-parse --verify --quiet "refs/heads/$F" || echo "local: absent"
```

**Remote:** through the bot's API, not `git push --delete`, which would run the full pre-push gate. Then I confirm it's gone:

```bash
gh api -X DELETE "repos/$R/git/refs/heads/$F"
git ls-remote --exit-code origin "refs/heads/$F"; echo "exit=$?"   # expect 2 = absent
git fetch --prune origin
```

The fold ends with the loss scan:
- `git status` shows only Briar's file still dirty (Briar is told it now sits on the successor);
- no unpushed refs;
- the successor's draft PR is open;
- the field notes and seated block are current.
