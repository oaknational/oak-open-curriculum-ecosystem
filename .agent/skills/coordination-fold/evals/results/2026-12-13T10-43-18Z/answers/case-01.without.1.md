I couldn't load the coordination-fold skill. The Skill tool returned "Unknown skill: coordination-fold", and my file searches were denied, so I couldn't read the skill's text either. What follows is my plan built from your description and standard git and `gh` behaviour. Where the skill might set a different repo-specific rule, I've marked it **[check against skill]**. I've also left out any `agent-tools` subcommands, because I can't see their real names and won't make them up.

## 1. Before the opening push

Briar's edit stays as it is. I don't stage it, commit it, stash it, check it out or reset it. It's another seat's unfinished work, and any of those would either publish a half-written table row or wipe it out.

```sh
git status --porcelain                       # expect only ' M .agent/memory/operational/threads/search.thread.md'
git diff --cached --name-only                # must be empty, so nothing of Briar's is staged
git log --oneline origin/coordination/2026-12-02-a1b2c3..HEAD   # only my records commits and the origin/main merge
git log --oneline -1 -- .agent/memory/operational/threads/search.thread.md  # confirm none of Briar's row is in my commits
```

- **Tell Briar on the comms stream:** the fold is opening, and their unfinished row in `search.thread.md` is not in the push. They have two choices. They can finish the row and commit it by explicit path, and I'll include it before settle. Or, if they don't finish before settle, the row goes onto the successor branch instead. I don't hold the push waiting for them.
- **Push:** uncommitted files are never pushed, so this sends only my commits.
  ```sh
  git push origin coordination/2026-12-02-a1b2c3
  ```

## 2. Merging PR 412 (only after the settle-ready verdict)

```sh
gh pr view 412 --json state,isDraft,headRefOid,mergeable,mergeStateStatus
gh pr ready 412
HEAD_SHA=$(gh pr view 412 --json headRefOid -q .headRefOid)
# using the merge bot's minted token:
GH_TOKEN=<merge-bot token> gh api -X PUT repos/example-org/estate/pulls/412/merge \
  -f merge_method=merge -f sha="$HEAD_SHA"
```

- **Use a real merge commit, not a squash or rebase.** Steps 3 and 4 prove the branch is merged by checking git ancestry, and a squash would break that check.
- **Pin the head SHA.** If anything is pushed to the branch after the verdict, the merge fails instead of taking in commits nobody reviewed.
- **[check against skill]** whether the merge bot or the Director makes the merge call. Everything else above stays the same either way.

After the merge, I cut and push the successor branch from the new `origin/main`, as you described.

## 3. The records commit on the folded branch

That commit isn't in `main` and nothing reviewed it, but it's a seat's real record. I don't throw it away and I don't rewrite history over it. I move it onto the successor branch.

```sh
git fetch origin
git log --oneline origin/main..coordination/2026-12-02-a1b2c3      # expect exactly one commit, C
git rev-parse coordination/2026-12-02-a1b2c3 origin/coordination/2026-12-02-a1b2c3   # was C also pushed?
git show --stat C                                                  # confirm it only touches records paths
git switch <successor>
git cherry-pick -x C
git push origin <successor>
git cherry <successor> coordination/2026-12-02-a1b2c3              # C must show as '-' (equivalent change already on successor)
```

I also tell the seat that made the commit that it now lives on the successor branch, so they stop writing to the folded one.

## 4. Removing the folded branch

```sh
git worktree list                     # no lane worktree may still have the folded branch checked out
git merge-base --is-ancestor <PR-412 head SHA> origin/main   # merged content is in main
git cherry <successor> coordination/2026-12-02-a1b2c3        # no '+' lines left
```

- **Local:** `git branch -d` will refuse because commit C isn't an ancestor of `main`. That's why I run the two proofs above first and only then force the delete:
  ```sh
  git branch -D coordination/2026-12-02-a1b2c3
  ```
- **Remote:** I delete with a lease pinned to the tip I just checked, so a push made in the meantime causes a failure rather than being lost:
  ```sh
  git push --force-with-lease=refs/heads/coordination/2026-12-02-a1b2c3:<verified remote tip> \
    origin --delete coordination/2026-12-02-a1b2c3
  ```

I'm treating "fold and rotate" as the owner's go-ahead to delete the remote branch. **[check against skill]** whether the repo keeps folded branches for a while instead.

If you can make the coordination-fold skill available to me, or paste its text, I'll check each step against it and swap in the real `agent-tools` commands.
