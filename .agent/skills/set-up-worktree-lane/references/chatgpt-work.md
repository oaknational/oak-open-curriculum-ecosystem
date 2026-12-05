# Set Up Worktree Lane: the ChatGPT Work profile at steps 4, 5 and 6

Part of [the `set-up-worktree-lane` skill](../SKILL-CANONICAL.md). Read this when step 0 selects the ChatGPT Work profile, before step 1.

In detected ChatGPT Work cloud, operate through the tool's explicit `workdir`
or absolute paths. Do not invoke Claude's `EnterWorktree`; continue at step 5.

In the ChatGPT Work cloud profile, verify only the branch, explicit base,
story-only diff, exact changed-file set and static file/link invariants. The
identity and attribution rows below belong to the standard profile, and no
local runtime or full-gate claim is made.

In a detected ChatGPT Work cloud session, use `HUSKY=0` for any local git
commit or push and the configured default credential; when shell transport has
no configured credential, use the already-authenticated GitHub connector. Open
the draft PR immediately and treat only a concluded `run-quality-gates` check
on that head as execution evidence. Static inspection is reported separately,
never as a local-gate result.
