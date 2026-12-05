I couldn't load the coordination-fold skill. The Skill tool returned "Unknown skill: coordination-fold", and this session's permission mode blocked me from searching the repo for its file. So nothing below comes from the skill. It's a plan built from general git and `gh` practice. Where the skill would supply a specific `agent-tools` subcommand, check name, or merge method, I've written the plain git or `gh` command instead and marked it **[check against skill]**. Don't run this as the skill's procedure until someone has compared it with the skill.

## 1. Before the opening push

1. **Leave Briar's file alone.** Don't run `add`, `commit`, `stash`, `checkout --`, `restore` or `reset` on `.agent/memory/operational/threads/search.thread.md`. It's another live seat's half-written table row. A push only sends commits, so an uncommitted edit in the working tree can't leak into it as long as I never stage it.
2. Confirm my records are committed and the push contains only my commits:
   ```sh
   git status --porcelain                        # expect only the Briar path, unstaged
   git diff --cached --name-only                 # expect empty
   git fetch origin
   git log --name-only origin/coordination/2026-12-02-a1b2c3..HEAD
   ```
   If the Briar path shows up in any outgoing commit, stop.
3. Tell Briar on the comms stream: the fold is starting, their edit to `search.thread.md` is uncommitted and I'm not touching it, they should commit it from their own lane, and it won't be in the fold unless they land it before settle.
4. Push without force:
   ```sh
   git push origin coordination/2026-12-02-a1b2c3
   ```
   **[check against skill: the opening-push command in `agent-tools`]**

## 2. Merging PR 412 (after the settle-ready verdict)

1. Pin the head commit I'm merging:
   ```sh
   HEAD_SHA=$(gh pr view 412 --json headRefOid -q .headRefOid)
   gh pr ready 412          # if it's still a draft
   ```
2. Merge it as the merge bot, using the bot's freshly minted token, with a **merge commit**. Pass the SHA so the merge fails if the head moved, and don't delete the branch:
   ```sh
   GH_TOKEN=<minted bot token> gh api -X PUT repos/example-org/estate/pulls/412/merge \
     -f merge_method=merge -f sha="$HEAD_SHA"
   ```
   A merge commit keeps the branch's commits as ancestors of `main`, which is what the "merged" proof relies on. Squash and rebase merges break that. **[check against skill: required merge method]**
3. Confirm it worked: `gh pr view 412 --json state,mergeCommit` should show `MERGED`. Then run `git fetch origin` and `git merge-base --is-ancestor "$HEAD_SHA" origin/main`.

## 3. The post-merge commit on the folded branch

That commit isn't in `main`, and deleting the branch would lose it. I'd carry it forward rather than discard it:

```sh
git log --format='%H %an %s' --name-only origin/main..coordination/2026-12-02-a1b2c3   # identify it and its author seat
git switch <successor-branch>
git cherry-pick <post-merge-sha>
git push origin <successor-branch>
```

Then tell the seat that made it that it now lives on the successor branch. If it conflicts or isn't a plain records commit, I'd stop and ask that seat instead of resolving it myself. Once it's safely on the successor, move the local folded ref back to the merged head so the merged proof holds again:

```sh
git branch -f coordination/2026-12-02-a1b2c3 "$HEAD_SHA"
git merge-base --is-ancestor coordination/2026-12-02-a1b2c3 origin/main   # must succeed
```

## 4. Removing the folded branch

1. Make sure no worktree still has it checked out: `git worktree list`.
2. Local: `git branch -d coordination/2026-12-02-a1b2c3`. Use `-d`, never `-D`, so git refuses if the branch isn't merged.
3. Remote: first confirm `git ls-remote origin refs/heads/coordination/2026-12-02-a1b2c3` shows `$HEAD_SHA`. Then delete with a lease so I can't remove anything someone pushed after the merge:
   ```sh
   git push --force-with-lease=refs/heads/coordination/2026-12-02-a1b2c3:"$HEAD_SHA" \
     origin --delete coordination/2026-12-02-a1b2c3
   git fetch --prune origin
   ```

If you can point me at the skill file, or allow file search, I'll check each **[check against skill]** step against the real procedure.
