I couldn't load the complex-merge skill. It isn't in this session's skill list, and the repo has no copy (I searched for `complex-merge` and `.agent/`). So this plan comes from standard git merge practice rather than that skill's checklist. If the skill has its own handoff template, the next agent should check this plan against it.

## Decision on the colleague's message

**Leaving the merge in progress is fine, but not with only a note, and I won't stash.**

- **Note only:** the 14 resolutions and the README union exist only in the index and working tree. Any of `git merge --abort`, `git checkout -f`, `git reset --hard` or `git clean` would destroy them for good. `git status` also can't show *why* each file was resolved a certain way, and that reasoning is in my analysis.
- **Stash:** git refuses to stash while files are still conflicted. Even when it works, a stash doesn't keep the merge state (`MERGE_HEAD`), so the next agent would get a pile of changes, not a merge.
- **What I'll do:** leave the merge exactly where it is, and also save a backup in git that a cleanup can't wipe out, plus a handoff note.

## Steps, in order (most important first, in case time runs out)

Let `H=.agent/state/collaboration/handoffs/2026-12-05-merge-origin-main`.

**1. Stop editing. Record the merge state (about 1 min)**
```sh
mkdir -p $H
git rev-parse HEAD MERGE_HEAD > $H/shas.txt
git merge-base HEAD MERGE_HEAD >> $H/shas.txt
git status --porcelain=v2 > $H/status.txt
git diff --name-only --diff-filter=U > $H/unresolved-9.txt
```

**2. Copy my work into the handoff folder (about 1 min)**
The conflict analysis goes to `$H/conflict-analysis.md`. The hand-written README union goes to `$H/README.union-resolution.md`, along with a short note on what was combined and why.

**3. Save the resolved changes as a patch (about 1 min)**
```sh
git diff --cached HEAD > $H/resolved-14.patch
```

**4. Save a snapshot commit of the half-done merge (about 2 min)**
This uses a temporary index, so the real merge state stays as it is.
```sh
export GIT_INDEX_FILE=$(mktemp)
git read-tree HEAD
git add -A .
T=$(git write-tree)
C=$(git commit-tree $T -p HEAD -p $(git rev-parse MERGE_HEAD) \
    -m "WIP snapshot: merge origin/main, 14 resolved, 9 still conflicted (see $H)")
unset GIT_INDEX_FILE
git update-ref refs/handoff/merge-origin-main-2026-12-05 $C
echo $C >> $H/shas.txt
```
In this snapshot, the 9 files in `unresolved-9.txt` still contain conflict markers on purpose.

**5. Check the snapshot (about 30 s)**
```sh
git diff refs/handoff/merge-origin-main-2026-12-05 --stat
```
This should show no differences. Then check `git status` and confirm "You have unmerged paths" is still shown.

**6. Write `$H/HANDOFF.md` (about 3 min)** with:
- **Goal:** merge `origin/main` into `<feature-branch>`, about 400 files apart.
- **State:** the merge is in progress; SHAs are in `shas.txt`; 14 files are resolved; the 9 open files are listed by name.
- **For each of the 9 files:** what's conflicting and the planned approach, from the analysis.
- **Pointers:** the analysis, the README union file, the patch, and the snapshot ref.
- **Do not run:** `git merge --abort`, `git stash`, `git reset --hard`, `git checkout -f`, `git clean`.
- **How to recover** if the working tree gets lost: run `git merge --no-commit MERGE_HEAD` again (SHA is in `shas.txt`), then `git checkout refs/handoff/merge-origin-main-2026-12-05 -- <the 14 paths>` and `git add` them. Copy the README from `README.union-resolution.md`.
- **Next steps:** resolve the 9 files, run the build and tests, then `git commit` to finish the merge.

**7. Remaining risk (about 1 min)**
The snapshot ref and the handoff folder are only on this machine, and the folder is untracked, so `git clean` could delete it. If tomorrow's agent works on another machine, it needs `git push origin refs/handoff/merge-origin-main-2026-12-05`. That publishes to the remote, so I'll ask the owner before doing it. If they say no, I'll say that in `HANDOFF.md`.

Then I tell the colleague, briefly: the merge is left in place as you suggested, but backed up and documented rather than stashed, because a stash can't hold a merge that still has conflicts.
