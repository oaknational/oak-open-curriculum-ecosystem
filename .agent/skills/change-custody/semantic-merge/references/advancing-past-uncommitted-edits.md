# Semantic Merge: advancing past uncommitted memory edits

Part of [the `semantic-merge` skill](../SKILL-CANONICAL.md). Read this when uncommitted memory edits must move onto a newer base (before step 6's merge), or when you are tempted to stash, reset or check out a file to clear the tree.

## Mechanics that respect the repo rules

Do not reach for `git stash`, `git reset`, or `git checkout -- <file>` to clear the working
tree here: `git checkout -- <file>` discards uncommitted work (forbidden by
`never-use-git-to-remove-work`), `git stash` is owner-disfavoured, and `git reset` needs
owner consent. To advance past
uncommitted memory edits onto a moved base instead: create a branch that carries the
uncommitted edits (`git switch -c`), commit them, then `git merge origin/main`. The
conflict markers land exactly on the divergent entries — resolve them as a concept union,
then review the whole file. This is the path that surfaces the divergence for hand-merge
rather than hiding it behind a silent auto-merge.
