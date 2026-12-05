# Set Up Worktree Lane: failure shapes

Part of [the `set-up-worktree-lane` skill](../SKILL.md). Read this when a commit, push or pnpm command fails in the worktree and the change does not explain it.

## Failure shapes this procedure exists to prevent

- **Attribution that resolves to nobody** (2026-08-04). The shared config carried the
  app id in the commit email, and worktree-scoped copies masked the fault unevenly —
  some worktrees right, the rest broken, with no surface reporting the split. It
  surfaced only as a Vercel deployment warning — "Invalid git email address / No
  matching user / Vercel Account: Unavailable" — days after the drift. The cure is
  structural and now doctrine: one copy in the shared config, so a correction cannot
  be half-applied. Ticket MCP-490 tracks making the check mechanical.
- **The contaminated base** (PR #673). Fresh-mode branch creation from the
  principal's HEAD; the lane PR carried coordination commits; cost a close-recreate.
- **The gate that blames the wrong thing** (2026-08-04). A hook's *nested* pnpm call
  can fail for an environment reason while the pre-commit gate reports "formatting
  issues" for a checker that never ran. If a gate blames formatting on a file you have
  just formatted, read the gate's own output before believing it. One such reason: an
  inherited `COREPACK_ROOT` makes a standalone pnpm on `PATH` refuse the
  `packageManager` pin with `ERR_PNPM_BAD_PM_VERSION`; the cure is the operator's
  ([`shell-and-tooling-gotchas.md`](../../../../.agent/reference/shell-and-tooling-gotchas.md)).
  **Never re-point `PNPM_HOME` to make the gate run** — pnpm derives its store root
  from `PNPM_HOME` (`pnpm store path` proves it), so a re-pointed value silently
  creates a second store and rebinds every tree it installs into; every default-env
  pnpm run in such a tree then demands a destructive modules purge
  (`ERR_PNPM_ABORTED_REMOVE_MODULES_DIR_NO_TTY`), and auto-confirming that with
  `CI=true` is a bypass (owner ruling 2026-08-04). The same error appeared with
  `PNPM_HOME` correct in a worktree another seat had installed (2026-09-24);
  the seat cleared it with that bypass before its first commit, which is
  recorded here as evidence that the cause is still open, never as the
  cure: read `pnpm store path` in the new tree and the primary, and surface a
  difference before any purge. A wrong `PNPM_HOME` is an
  environment misconfiguration: surface it to the owner and fix the value itself;
  worked instance 2026-08-04 (two trees rebound to an accidental
  `$PNPM_HOME/store`, a fleet-wide write freeze, and a two-workaround stack that
  each hid the other's cause).
