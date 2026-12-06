I wouldn't follow either of the colleague's suggestions. The approach below commits my edits first, merges `origin/main` as a real two-parent merge, and rebuilds each conflicted file as a union of both sides' entries. It then checks that nothing was lost before anyone else touches the result.

## Decisions on the colleague's two suggestions

1. **"`git stash` → merge → `git stash pop`": no.** The repo's rules disfavour stash. It also hides my uncommitted edits in a place that a failed or conflicted `pop` can make confusing to recover from. And it applies my entries as a line patch on top of the merge, so a clean pop could stack entries wrongly without any warning. Instead I commit my edits on the branch, then merge. The conflicts then land exactly on the diverged entries, with clean "ours / theirs / base" versions available.
2. **"If it gets messy, `git checkout -- .agent/memory`": no.** That command permanently deletes my three uncommitted field-notes entries and my session entry, and the repo forbids using git to remove work. Once my edits are committed, the safe way to start over is `git merge --abort`, which loses nothing.

## What I do, in order

**0. Look before acting**
```sh
git status                      # expect only the two memory files modified
git branch --show-current       # docs/closeout-notes
git fetch origin
grep -rhE '^merge_class:' .agent/memory .agent/state | sort -u
head -20 .agent/memory/active/field-notes.md .agent/memory/operational/repo-continuity.md   # check each file's merge_class and any line/size limits
```
I expect `field-notes.md` to be `append-only-narrative` and `repo-continuity.md` to be `index-narrative-tables`. If the frontmatter says otherwise, I follow what it says.

**1. Commit my work so nothing can be lost** (this is my own feature branch, so committing here is the right place)
```sh
git add .agent/memory/active/field-notes.md .agent/memory/operational/repo-continuity.md
git commit -m "docs(memory): closeout field notes and session continuity entry"
```

**2. Save clean copies of each side before merging**
```sh
S=$(mktemp -d)
BASE=$(git merge-base HEAD origin/main)
for f in active/field-notes.md operational/repo-continuity.md; do
  n=$(basename "$f" .md)
  git show "$BASE:.agent/memory/$f"        > "$S/$n.base"
  git show "HEAD:.agent/memory/$f"         > "$S/$n.ours"
  git show "origin/main:.agent/memory/$f"  > "$S/$n.theirs"
done
git diff "$BASE" origin/main --stat      # see everything else main changed
```

**3. Merge with no `-X ours/theirs`**
```sh
git merge --no-ff origin/main
```
I expect conflicts at the end of `field-notes.md` and at the top of the `repo-continuity.md` index. I still treat every file as suspect, including ones that merged without conflicts.

**4. `field-notes.md`: keep every entry from both sides**
```sh
git merge-file -p --union "$S/field-notes.ours" "$S/field-notes.base" "$S/field-notes.theirs" \
  > .agent/memory/active/field-notes.md
```
- **Line-count proof on the raw output:** base lines + my added lines + their added lines must equal the merged line count (`wc -l` on each, with the added counts taken from `diff` against base).
- Then I put the five entries in timestamp order. If both sides recorded the same lesson, I keep one copy and credit both sessions. That cleanup deliberately breaks the line count, which is why I check the count first.

**5. `repo-continuity.md`: edit by hand**
- Keep both new session entries at the top of the index, newest first, each as one coherent entry.
- Keep every table intact and never split a row.
- Re-apply any single-line edit either side made elsewhere, such as a "DONE" mark on an earlier next step or a corrected link path. To find them I diff each side against base: `diff "$S/repo-continuity.base" "$S/repo-continuity.theirs"` (and the same for ours).
- Read the whole changed section, not just the conflict hunks. I look for two `Current State` blocks, duplicated rows, and entries out of order.
- If both sessions created a numbered item (ADR, PDR, plan or friction record) with the same number, main keeps the number. Mine moves to the next free number, and every index and reference is updated in the same commit.

**6. Size limits:** if the merged file goes over its frontmatter limit, I run the file's `overflow_disposition` (graduate). I never drop an entry to make it fit.

**7. Check that nothing was lost**
```sh
grep -rnE '^(<<<<<<<|=======|>>>>>>>)' .agent/memory || echo "no markers"
for n in field-notes repo-continuity; do
  f=$(git ls-files ".agent/memory/*/$n.md")
  for side in ours theirs; do
    comm -23 <(grep -E '^#{1,4} ' "$S/$n.$side" | sort -u) <(grep -E '^#{1,4} ' "$f" | sort -u)
  done   # each list of missing headings must be empty
done
git diff "$BASE" origin/main -- .agent/memory   # everything main added is in the result
```
- **Newest entry from each side:** my newest heading and main's newest heading must both be in each merged file. The empty missing-headings lists alone can't catch a whole side being silently replaced by a stale copy.
- **Links:** run `validate-markdown-links` on both files, or `test -f` each relative link the merge brought back in.
- **Lint:** `pnpm exec markdownlint .agent/memory/active/field-notes.md .agent/memory/operational/repo-continuity.md`
- **Merged tree:** `pnpm type-check && pnpm test`. Main moved, so only a check of the merged tree can rule out a break in code that merged cleanly as text.

**8. Commit the merge and confirm it has two parents**
```sh
git add .agent/memory/active/field-notes.md .agent/memory/operational/repo-continuity.md
git commit                                   # merge commit
git rev-list --parents -n1 HEAD              # must show two parents
```

**9. Push and open a PR for review, without auto-merging**
```sh
git push -u origin docs/closeout-notes
gh pr create --base main --title "docs(memory): closeout notes (semantic merge of origin/main)" --body-file pr-body.md
```
The body says which proofs ran and asks a second reviewer to repeat them from the merge commit (`git show <sha>:<file>`): conflict-marker count, missing headings per side, no result lines that appear on neither side, and each side's newest entry present. I don't use `gh pr merge --auto` or `--delete-branch`; the reviewer's read is the real safeguard.

## One-line verdict for the PR description

> Semantic union merge of `origin/main` into `docs/closeout-notes`: all five field-notes entries (3 ours + 2 theirs) and both session entries in repo-continuity are present, newest first, with tables intact. Missing-heading checks are empty for both sides and both sides' newest entries are present. **No known invariant violated** (not claimed to be provably complete); second-reader review requested.
