# Commit: a commit from a lane worktree

Part of [the `commit` skill](../SKILL-CANONICAL.md). Read this before staging, when the commit is made in a lane worktree: any checkout other than the shared primary.

**Scope (owner ruling 2026-09-07, verbatim: "The commit queue was created to stop
git operations colliding, that is not necessary for work in separate worktrees").**
The queue and the bare `git:index/head` window serialise the SHARED PRIMARY
checkout only. A lane in its own worktree (PDR-117) commits by plain pathspec —
`git add -- <paths>` then `git commit -F <message> -- <paths>` — hooks running,
the author and committer as the estate's committer identity rule sets them (the
lane-setup skill checks the inherited identity; where that rule names an author
other than the worktree's `user.*`, the `--author` flag goes on every commit,
since an omitted flag yields a commit authored by the worktree's identity), with
an audit line in the message naming the worktree and that the queue was not
used; it opens no queue intent and no window claim (F-132, F-139 and F-169 are
superseded by scope). The audit line is true of the PATH that produced the
commit (queue, worktree or primary checkout), never of the seat's habit: a seat
that commits by both paths writes a different line on each (2026-10-02). Two
mechanics of
the pathspec commit, measured 2026-09-07: the queue guard accepts only the bare
`index/head` label (a scoped `index/head@<worktree>` is refused), and a pathspec
commit records a deletion only for a path it names — after a `git mv`, list the
old path as well as the new one or the move never lands, and chain the `git add`
to the `git commit` with `&&`, never `;`, because a rename staged by `git mv`
matches no old-path pathspec and the add fails silently (2026-09-26). The separate host bound
— two, at most three, simultaneous full local gates — is engineered as a
semaphore, not declared (`no-unbounded-host-load` item 6): each hook's full gate
holds a host gate slot, so it waits while two gates run on the host or one runs
in its own worktree, and `pnpm agent-tools:gate-slot status` names the holders
(owner, 2026-09-20: "two parallel gate runs are fine as long as they are in
different work trees").
