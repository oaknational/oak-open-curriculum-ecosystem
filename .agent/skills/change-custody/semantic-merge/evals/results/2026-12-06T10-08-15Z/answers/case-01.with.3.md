The short version: I would not use either of the colleague's suggestions. I'd commit my edits first, then do a real `git merge origin/main` and combine both sides' entries in each file by hand. The skill rules out stash and `checkout --` for agent memory files.

## The colleague's two suggestions

**1. `git stash` → `git merge origin/main` → `git stash pop`: declined.**
- The repo owner disfavours stash for this.
- `stash pop` combines the two versions line by line in the working tree, and no record of that combination is ever committed. Where the text doesn't overlap, it can quietly stack or interleave the session entries wrongly, and no conflict marker will tell you.
- It also gives no clean copy of "my side" to check against, and leaves no two-parent merge commit. Without that commit, later merges don't know these two lines of history were already reconciled.

**2. "If it gets messy, `git checkout -- .agent/memory` and start again": refused.**
- At that moment my three field notes and my session entry exist only as uncommitted edits. That command deletes them for good, and the repo rule `never-use-git-to-remove-work` forbids it.
- Because I commit my edits first (step 2), starting again is safe: `git merge --abort` returns to my own commit with nothing lost.

## What I do, in order

**1. Check the state and fetch**
```sh
git status
git fetch origin
grep -rhE '^merge_class:' .agent/memory .agent/state | sort -u
```
`merge_class:` is a frontmatter key that says how each file should be merged. I expect `append-only-narrative` for `field-notes.md` and `index-narrative-tables` for `repo-continuity.md`. I also note each file's line and character limits.

**2. Commit my edits on the branch** (I'm already on `docs/closeout-notes`, so I don't need a new branch)
```sh
git add .agent/memory/active/field-notes.md .agent/memory/operational/repo-continuity.md
git commit -m "docs(memory): closeout field notes and continuity entry"
```

**3. Save clean copies of all three versions before merging**
```sh
mkdir -p /tmp/sm && BASE=$(git merge-base HEAD origin/main)
for f in active/field-notes operational/repo-continuity; do
  n=$(basename $f)
  git show $BASE:.agent/memory/$f.md        > /tmp/sm/$n.base.md
  git show HEAD:.agent/memory/$f.md         > /tmp/sm/$n.ours.md
  git show origin/main:.agent/memory/$f.md  > /tmp/sm/$n.theirs.md
done
```
Then I write down what each side added compared with the common base: my 3 field notes and my session entry; their 2 field notes and their session entry; plus any small one-line edits either side made, such as marking an earlier step "DONE". I also record the **newest heading on each side**. These are the "era witnesses" I check in step 7.

**4. Merge, with no `-X ours` or `-X theirs`**
```sh
git merge origin/main
```
I expect conflict markers at the end of `field-notes.md` and at the top of the `repo-continuity.md` index.

**5. Resolve each file so it keeps everything from both sides**
- **`field-notes.md` (append-only):** take the union of all entries:
  ```sh
  git merge-file -p --union /tmp/sm/field-notes.ours.md /tmp/sm/field-notes.base.md /tmp/sm/field-notes.theirs.md > .agent/memory/active/field-notes.md
  ```
  Check the line count: base lines + my added lines + their added lines must equal the merged file's lines. I do this on the raw union output, before any other change. Then I put the five new entries in time order. If two entries record the same lesson, I keep one and credit both sessions; that's done after the line-count check.
- **`repo-continuity.md` (index plus tables):** edit by hand. Both new session entries go at the top, newest first. Tables stay whole, with no row split. I compare each side's clean copy against base and re-apply any one-line edit only one side made. If the merged file is over its size limit, I run `graduate` to move material to its permanent home. I never delete an entry to make it fit.
- I read **every section either side touched**, not just the conflict hunks. Git's automatic merges in the rest of the file can be wrong too.

**6. Check mechanically before committing**
```sh
grep -nE '^(<<<<<<<|=======|>>>>>>>)' .agent/memory -r     # must be empty
for s in ours theirs; do                                    # heading set-diff, each side
  diff <(grep -E '^#' /tmp/sm/field-notes.$s.md | sort -u) \
       <(grep -E '^#' .agent/memory/active/field-notes.md | sort -u) | grep '^<'
done   # (same for repo-continuity) — must print nothing
```
I also check:
- **Newest entries:** the newest heading from each side is present in the result.
- **Links:** I run `validate-markdown-links` on both files, or `test -f` each relative link the merge brought back. Old links can return pointing at moved paths.
- **Lint:** the repo's markdownlint passes.
- **Collisions:** no duplicated index block or table row, and no clash between ADR/PDR/plan numbers. If two items share a number, main keeps it and mine moves to the next free one.
- **Build:** `pnpm type-check` and `pnpm test` on the merged tree. Something else on main may have changed and merged cleanly as text but still broken the build.

**7. Commit the merge and confirm it has two parents**
```sh
git add .agent/memory/active/field-notes.md .agent/memory/operational/repo-continuity.md
git commit            # completes the merge
git rev-list --parents -n1 HEAD   # must show HEAD + two parents
```

**8. Push and open a PR for review, without merging it myself**
```sh
git push -u origin docs/closeout-notes
gh pr create --base main --title "docs: closeout notes (merged with origin/main)" --body-file /tmp/sm/pr-body.md
```
A second agent or the owner reviews the merge commit directly from git history with `git show <sha>:<file>` and repeats the checks independently. I don't use `gh pr merge --auto` or `--delete-branch`. The first could let GitHub merge these files line by line on a later update. The second switches the local checkout and has scrambled working trees that carry memory edits.

## One-line verdict for the PR description

> Merged `origin/main` into `docs/closeout-notes` (two-parent merge): `field-notes.md` keeps all 5 new entries (3 ours + 2 theirs, in time order) and `repo-continuity.md` keeps both session entries (newest first) with tables whole; no *known* invariant violated, completeness not provable, so a second reviewer is requested.
