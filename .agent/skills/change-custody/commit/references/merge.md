# Commit: a merge commit

Part of [the `commit` skill](../SKILL-CANONICAL.md). Read this before recording a merge commit, in any checkout.

## Merge commits — the queue workflow does not apply

`git merge -m` takes no `--author`, so a sync merge recorded with it is
bot-authored (one was re-recorded with an identical tree before its push,
2026-09-25); the form that carries the owner as author and runs the same
commitlint path as any other commit is `git merge --no-commit origin/<base>`,
then `git commit --author="<owner name> <owner noreply email>" -F <message>`.

Merge commits CANNOT ride the `commit-queue -- commit` workflow: a
pathspec-scoped `git commit` is illegal mid-merge, and the queue's inner
commit is pathspec-scoped by design. This is a structural mismatch, not a
defect — do not treat the workflow's refusal as an F-112-class failure or
reach for `--no-verify`. The merge-commit path (worked and verified at the
PR-295 semantic main-merge, 2026-07-06; PDR-049 prescribes exactly this merge
topology for memory-file reconciliation):

1. **Preconditions**: sole-agent commit window (no fresh peer
   `git:index/head` claim or queue entry), and a `git:index/head` claim
   opened for the merge window as in move 1 of `primary-queue.md`. The whole-index commit absorbs
   everything staged, so this is the one sanctioned exception to
   [`stage-by-explicit-pathspec`](../../../../rules/stage-by-explicit-pathspec.md)
   — its safety rests entirely on the sole-agent window plus the first-hand
   staged-set verification below. **Claim scope is per working tree**: the
   bare `git:index/head` label names the primary/shared checkout's index;
   an agent committing from its own worktree (PDR-117) claims
   `git:index/head@<worktree-name>` instead, and this merge path's
   sole-agent precondition reads only SAME-TREE claims plus the queue —
   a peer's worktree gate run neither blocks nor is blocked by a
   primary-tree merge window. This merge path invokes no queue guard, so
   the scoped `git:index/head@<worktree-name>` claim stays its shape. On
   the QUEUED commit path the tooling does not yet accept the scoped
   spelling — `commit-queue guard` and the queue workflow match the bare
   `index/head` only (frictions F-132, recurred at two seats 2026-09-06) —
   so there a worktree seat opens `git:index/head` with its intent text
   naming the worktree until the guard learns the scoped label; the
   same-tree reading above stays the design intent on both paths.
   (Superseded for worktree lanes by the 2026-09-07 scope ruling in `worktree.md`: a
   worktree merge commits plainly with no queue and no window claim; the bare
   label and the queue belong to the shared primary.)
2. **Verify the staged set first-hand**: mid-merge, the index IS the merge
   resolution — read `git status` and `git diff --cached --stat` and confirm
   every path belongs to the merge (conflict resolutions plus the merge's own
   union writes). There is no queue fingerprint; the first-hand read is the
   verification. Assert the merge is still in progress before the commit
   (`git rev-parse -q --verify MERGE_HEAD`) and read the parent count after it
   (`git rev-list --parents -n 1 HEAD`): a resolution committed once the merge
   state had gone landed as a plain one-parent commit (2026-09-10). In a linked
   worktree the marker lives in that worktree's own git directory
   (`worktree-hygiene`).
3. **Commit the whole index plainly**: `git commit` (message via `-F`, no
   pathspec, no `--no-verify`) so the full pre-commit gate runs and the hook
   is the green verdict.
4. **Close the claim** with the merge SHA as usual (move 4 of `primary-queue.md`).

For the semantic-merge topology itself (which branches merge where, and how
memory files reconcile as unions), PDR-049 and the `semantic-merge` skill
govern; this subsection owns only the commit mechanics.
