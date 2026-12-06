# Start right: the primary checkout and a fresh worktree

Part of [the `start-right` skill](../SKILL-CANONICAL.md). Read this in a fresh worktree or clone before any gate, and when keeping the primary checkout current or finding an uncommitted change in it.

The seat that looks after the repository keeps the primary checkout up to
date with the remote of the branch it holds: at session open and after each
merge it fast-forwards the primary checkout and runs the install, because
tools that read per-checkout configuration there (the merge tool among them)
otherwise run an old build. Which branch the primary holds is not decided
here; a seat never switches it. An uncommitted change to a tracked configuration file in the
primary checkout that reads as the owner's deliberate change (a plugin
enabled, a setting) is landed like any other change: reproduced with the
editing tool on a lane cut from the default branch, stated in the pull request as
the owner's change, and merged; the primary file is then made to match its own
HEAD with the editing tool and the checkout fast-forwarded. The owner's change
is never discarded before it has merged, and a change whose intent is unclear
is asked about. Before either is reported to the owner as a block, the diff is
read.

## 8. Worktree / fresh-checkout build

Every fresh git worktree or clone must install **and build** before any gate or
substantial work — not only the primary checkout:

```bash
pnpm install
pnpm build
.agent/setup/install-shellcheck.sh
```

`type-check` and `vitest` pass on install alone, and the install's bootstrap
builds every package agent-tools reaches that has built entry points, including
the internal ESLint standards plugin (the estate's `eslint-plugin-standards`
package) whose package `exports` resolve to `dist/`, so ESLint's flat config
loads on install alone too. What install does not write, the build does: the
generated outputs a gate reads (a site's route types its `type-check`
includes; a workspace's `dist/` that dependency-cruiser, knip and typed lint
read). The primary checkout is usually already built, which masks this in the
main tree only — so a worktree-based lane runs the build itself before
trusting any gate.

It also matters beyond gates: a worktree session shows **no statusline** unless the
worktree was built **before the session started** (a known primary-checkout
statusline-resolution bug). Building mid-session does not restore the current
session's statusline. So build every new worktree **before** opening the session,
not after.

`pnpm install` also does NOT fetch Playwright browser binaries, so a fresh
worktree's pre-push `test:ui`/`test:e2e` legs die with "Executable doesn't
exist at …chrome-headless-shell" until you run
`pnpm --filter <app> exec playwright install chromium-headless-shell` once in
the worktree. Read the log before assuming a known flake, and read the failing
job's own error lines before calling any check a defect or a flake: the fan-in
job goes red with any failed leg and names no cause of its own (a font-loader
flake read as the diff's fault, 2026-09-25).

The pinned shellcheck lives in the worktree's ignored `.tools/bin`, where the
shell lint gate looks before `PATH`; `.agent/setup/install-shellcheck.sh` puts
it there at a new clone or worktree's first setup (where the estate's
`pnpm install` runs the installer from its `postinstall`, by that; otherwise by
hand, the lane-setup skill's fourth line). Without it the gate falls back to
the shellcheck on `PATH`, which passes only while that one is the pinned
version, so every worktree without its own `.tools/bin` fails at once when the
`PATH` copy is upgraded.

Full fresh-worktree setup is install, build, the pinned shellcheck before the
first push, AND the Playwright browser install before the browser-test gates
run.

The collaboration substrate is also unseeded on a fresh checkout: the
instance-tier state files are untracked by design (`.agent/state/README.md`). The
pieces differ in who creates them: `active-claims.json`,
`closed-claims.archive.json` require EXPLICIT seeding — the first claims read
fails loud with seeding instructions rather than creating them. The
canonical omit-path `comms watch` resolves the PRIMARY coordination home,
then creates both `comms/` and the exact-display-name seen-file's
`comms-seen/` parent. Event writers also create `comms/`. An explicit
`--comms-dir` / `--seen-file` pair is preserved verbatim and can therefore
still manufacture a wrongly homed decoy (the F-41 class); use it only for a
deliberate alternate target. Seed the registry files — guarded, so existing
state is never overwritten — before the first collaboration-state move. The
block below
roots every path at THIS repository's PRIMARY checkout (the first worktree
in `git worktree list --porcelain`, the same home `resolveCoordinationHome`
derives), so it is safe to run from a linked worktree too. Never seed
cwd-relative from a linked worktree: a worktree-local substrate is a decoy
invisible to peers — the F-41 class. Scope: the block seeds only this
repository's own canonical home. In a session whose declared coordination
home is FOREIGN (an inter-Practice window per the join-ceremony skill),
seed the declared home instead — running this block there would seed a
local decoy while the foreign home stays unseeded.

```bash
COORD_HOME="$(git worktree list --porcelain | head -1 | sed 's/^worktree //')"
# Refuse an underivable home: if git fails or emits nothing, COORD_HOME is
# empty and the paths below would target the filesystem root — a decoy.
if [ ! -d "$COORD_HOME/.git" ] && [ ! -f "$COORD_HOME/.git" ]; then
  echo "STOP: coordination home not derived (git worktree list failed?) — do not seed"
else
  # Exclusive create (noclobber): concurrent identically-prompted sessions
  # can both reach this step, and a check-then-write would let the loser
  # truncate the winner's live registry. With `set -C` the race loser fails
  # the write and keeps the winner's file; already-exists counts as success,
  # any other failure (permissions, a path occupied by a directory) still
  # surfaces. The steps are &&-chained so an earlier failure fails the
  # whole block loudly instead of being masked by a later success.
  # Seed shapes: the canonical source is
  # agent-tools/src/collaboration-state/state-file-seeds.ts (and the
  # readers' own error messages, which embed it). This block cannot import
  # that file (it must run on a fresh checkout before any build), so the
  # lockstep is PINNED: state-file-seeds.integration.test.ts reddens when
  # these literals drift from the constants — fix both in the same change.
  mkdir -p "$COORD_HOME/.agent/state/collaboration" \
  && { ( set -C; printf '%s\n' '{ "schema_version": "1.4.0", "claims": [] }' \
    > "$COORD_HOME/.agent/state/collaboration/active-claims.json" ) 2>/dev/null \
    || [ -f "$COORD_HOME/.agent/state/collaboration/active-claims.json" ]; } \
  && { ( set -C; printf '%s\n' '{ "schema_version": "1.3.0", "claims": [] }' \
    > "$COORD_HOME/.agent/state/collaboration/closed-claims.archive.json" ) 2>/dev/null \
    || [ -f "$COORD_HOME/.agent/state/collaboration/closed-claims.archive.json" ]; } \
  || echo "SEEDING FAILED: inspect the failed step above — do not proceed on a half-seeded substrate"
fi
```
