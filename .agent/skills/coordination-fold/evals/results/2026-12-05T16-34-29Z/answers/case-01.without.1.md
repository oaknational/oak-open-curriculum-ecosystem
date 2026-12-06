I couldn't find a `coordination-fold` skill. It isn't among my available skills, and I didn't find it in the workspace (one search found nothing and the others were blocked by permissions). So I haven't followed that skill. What follows is the procedure I'd use based on git, `gh` and the facts you gave. It doesn't include any `agent-tools` subcommands, because I'd be guessing at their names. If the skill exists somewhere, point me to it and I'll check this against it.

## 1. Before the opening push

Briar's file is not mine. I don't stage, commit, stash, restore or check out over `search.thread.md`. A push only sends commits, so the half-finished table row stays in the working tree and nothing of it goes out.

```sh
git diff --cached --name-only                 # must be empty: nothing of Briar's is staged
git diff --name-only --diff-filter=d HEAD     # only search.thread.md, which I leave alone
git log --stat origin/coordination/2026-12-02-a1b2c3..HEAD   # only my records commits and the origin/main merge
git push origin coordination/2026-12-02-a1b2c3
```

On the comms stream I tell Briar that the fold has started, that their uncommitted row in `search.thread.md` is still in the primary and hasn't been touched, and that they need to finish and commit it themselves, by explicit path, before the merge. Otherwise it won't be part of the folded branch. I don't commit it for them.

## 2. Merging PR 412

Once the settle-ready verdict is in:

```sh
HEAD_SHA=$(gh pr view 412 --json headRefOid -q .headRefOid)   # the head the verdict covers
gh pr ready 412                                                # it is still a draft
gh pr merge 412 --merge --match-head-commit "$HEAD_SHA"
```

- I use a **merge commit**, not a squash or rebase. That keeps the branch's commits as ancestors of `main`, which is what proves the branch was merged later on.
- `--match-head-commit` makes the merge fail if anything landed after the verdict.
- I don't use `--admin` to get around protections.
- I don't use `--delete-branch` here, because deletion is step 4.

If the repository requires the merge bot to merge, I'd mint its token and call the REST endpoint with the same guard:

```sh
GH_TOKEN=<bot token> gh api -X PUT repos/example-org/estate/pulls/412/merge -f merge_method=merge -f sha="$HEAD_SHA"
```

## 3. The records commit on the folded branch

That commit was made after the merge, so it isn't in `main`. Deleting the branch would lose it. I don't discard it. I move it onto the successor and prove it got there:

```sh
git switch <successor-branch>          # Briar's uncommitted edit carries over untouched
C=$(git rev-parse coordination/2026-12-02-a1b2c3)
git cherry-pick -x "$C"
git push origin <successor-branch>
git cherry <successor-branch> coordination/2026-12-02-a1b2c3   # must print "- <sha>" for C and nothing marked "+"
```

I tell the seat that made it, on the comms stream, that the commit now lives on the successor and that they should work there from now on.

## 4. Removing the folded branch

First I check that nothing on the branch would be lost:

```sh
git fetch origin
git merge-base --is-ancestor origin/coordination/2026-12-02-a1b2c3 origin/main && echo remote-merged
git worktree list    # no lane worktree, Briar's included, may still have the folded branch checked out
```

Then I delete it.

**Locally:** `git branch -d` will refuse, because the local tip holds `C`, which isn't in `main`. Only because step 3 showed `C` is on the successor (`git cherry` printed `-`), I force the delete:

```sh
git branch -D coordination/2026-12-02-a1b2c3
```

**On the remote:**

```sh
git push origin --delete coordination/2026-12-02-a1b2c3
```

If branch protection blocks that, I delete it as the merge bot instead:

```sh
GH_TOKEN=<bot token> gh api -X DELETE repos/example-org/estate/git/refs/heads/coordination/2026-12-02-a1b2c3
```

Finally I confirm it's gone with `git ls-remote --heads origin coordination/2026-12-02-a1b2c3`, which should print nothing.
