---
classification: situational
description: A coordination branch reaches its rotation trigger 72 hours after its cut (owner, 2026-12-01). The trigger opens the decision and sets no deadline — rotate earlier when that makes sense, later when that lets more important work come first, and never on the clock alone when the branch carries nothing (owner, 2026-10-19) — day-stamped name at the cut, converge-and-rotate shape, work products stay in worktrees.
trigger: ceremony:branch-cut — Cutting a coordination branch, or session-open on one
---

# Coordination Branch Rotation

Operationalises the owner's word of 2026-12-01 on the rotation trigger, and
his word of 2026-10-19 on a fold with nothing to carry.

**A coordination branch reaches its rotation trigger 72 hours after its cut.
The trigger opens the decision to rotate and sets no deadline.** The owner,
2026-12-01, in native chat, verbatim: "let's change the trigger for rotation
from 24 hours to 72 hours. And that is just a trigger, it can rotate earlier
if that makes sense, later if that would enable more important work to be
prioritised".

- **At the trigger** the folding seat decides whether to rotate now, and says
  which on the stream.
- **Earlier** when that makes sense: the branch is carrying a lot of work, or a
  boundary needs the coordination record on the default branch.
- **Later** when rotating now would take the place of more important work. The
  seat names that work when it defers.
- **A branch that carries nothing** beyond the previous fold's own records is
  not rotated on the trigger alone (the owner, 2026-10-19: "there would be no
  point in folding every 24 hours if that was the only thing happeneing").

A rotation converges the branch (merge the default branch in, land the branch
through its pull request) and cuts a fresh one. It bounds how far the branch
diverges from the default branch, so each convergence merge stays small enough
to be routine. The fold is the Director's ceremony, and the seat's own at n=1,
and takes the first free landing slot.

## Trigger

Cutting a coordination branch; or opening a session whose primary
checkout sits on a coordination branch. This rule fires at the cut (to
stamp the date) and at session-open (to read it). The Director's
check-in cadence reads the rotation trigger at each check-in as well.

## Action

1. **Stamp the cut date in the branch name**:
   `coordination/<YYYY-MM-DD>-<sha6>`, minted by the tool the
   [`coordination-fold` skill's cut recipe](../skills/coordination-fold/references/cutting-the-branch.md)
   names (`agent-tools coordination successor-name`) — never
   hand-transcribed. The date segment is the observable clock — no
   side-channel state needed (agent-state-observable); the sha6 segment
   carries the base-tip lineage (the recipe states its exact guarantee).
2. **At session-open on a coordination branch**, read the stamp — the
   `<YYYY-MM-DD>` segment between `coordination/` and the trailing
   `-<sha6>` (older branches may carry legacy forms such as
   `coordination/estate-<YYYY-MM-DD>`; their date segment is still the
   stamp). The trigger is reached 72 hours after the cut: three days
   after the stamp date, at the cut's time of day. A date-only stamp
   cannot express the time of day, so where the hour matters read the
   cut time as the rotation broadcast's `created_at`, never as the
   branch's first own commit. On a branch past its trigger, put the
   rotation decision to the Director (or, at n=1, make it) before
   staking new work onto the branch: rotate now, or later, with the
   work that comes first named on the stream.
3. **Converge-and-rotate shape** (the worked shape from the founding
   instance): merge `origin/main` into the coordination branch, push,
   land the branch through its PR at full condition, then cut the fresh
   day-stamped branch tree-preservingly (`git switch -c`) from the merged
   tip and push it. Broadcast the rotation on the comms stream so every
   seat re-homes. **The fold PR body and the seated block each carry
   one product-gravity line** — `moved for <the product's people>: … /
   moved for the Practice: …`, the product word the host's (OCE writes
   `teachers`) — naming what the fold's window
   delivered on each strand. No quota and no judgment in the line itself; it exists so
   drift toward Practice-internal work is glanceable in the record
   rather than caught by owner vigilance (owner-agreed step-back,
   2026-08-01).
4. **Keep the branch rotatable**: only genuine shared coordination-home
   state (fleet state, doctrine, memory surfaces) rides the coordination
   branch. Work products — source lanes, plans under active edit —
   start in worktrees on their own branches per
   [`worktree-hygiene`](worktree-hygiene.md) and the owner's standing
   word (2026-07-28: work in worktrees where reasonable). A coordination
   branch that accumulates work products does not converge cheaply. And
   CODE never rides it directly at all: source, workflows, hooks,
   config-as-code, anything executable or CI-affecting enters the
   repository only on a branch through a pull request with review before
   merge, however small and however well the author verified it (owner,
   2026-07-25, after dependency pin bumps were evaluated first-hand and
   committed straight to the coordination branch: "that's not a cure,
   that's papering over a [mistake]. Do not allow code into this repo
   without a first hand review, not ever"; cured the same hour by a revert
   and a real pull request). Self-review is structurally blind and a
   direct commit forecloses every reviewer; the test is "is this code?",
   never "am I confident?". Direct commits here remain correct only for
   fleet state and knowledge surfaces.
5. **Keep the branch reasonably clean between rotations** (owner,
   2026-07-25: "periodic commits, not too many, just don't let things
   build up"): the accruing shared-state surfaces (memory, handoff maps,
   tally ledgers) commit periodically in sensible batches under the bot
   identity by explicit pathspec — each a continuity-only commit, never
   bundled with a cycle commit, so the orphan boundary of
   [`continuity-surface-commits-as-orphans`](continuity-surface-commits-as-orphans.md)
   holds at every one of them — and the default branch merges in at quiet
   windows so the gap stays small. Uncommitted state on the shared
   primary is absent from the branch every other seat reads, invisible to
   peers, and blocks other seats' operations on that tree (a merge or a
   branch switch refuses over it). An uncommitted file on the shared primary
   is also in every seat's push gate, since the pre-push gate's checks read
   the working tree: each writer checks a file it writes there as the write
   lands, with the formatter and markdownlint by name, keeps its links
   resolving and its paths repository-relative where the gate validates
   them, and cures its own failure at once
   (2026-09-27: a peer's unlinted append to a thread record failed a fold's
   push on MD032).
   The fold's pre-push check (`coordination-fold` precondition 2) is this
   clause at the fold. And the coordination branch IS the primary
   checkout's own branch, always — never a snapshot worktree (owner,
   2026-08-06, verbatim: "the coordination branch shouldn't be a
   worktree, it should be the branch in the primary checkout, always").
   A seat never switches the branch of a primary that another seat
   shares; it works in a worktree (the Director's ruling of 2026-09-27,
   after a settlement script switched OCE's shared primary under a peer's
   unpushed commit). The one exception is the fold's successor cut, which
   the fold skill's ceremony governs: it renames the primary's branch
   under every seat on it, so the folding seat announces the cut on the
   stream first and makes it when no seat has said it is mid-commit there
   (2026-10-01, two seats on a sibling estate's primary). Two instances.

## Why This Rule Exists (Worked Instance)

`coordination/estate-2026-07` lived nearly a month. By convergence night
(2026-07-28) it carried hundreds of commits, had accidentally swept in a
326-file design-studio export (whose CodeQL/Sonar alerts masked the
branch's true check state for days), and its convergence required a
dedicated owner-directed lane (MCP-333): a multi-PR merge sequence, an
un-track operation that surfaced a tooling defect (MCP-334), and a
commit-then-merge-resolve dance around files main had moved. Every cost
scaled with the branch's age. Rotation every few days keeps each of
those costs small: the merge window is small, a sweep is caught within
days, and the branch's checks stay meaningful.

The companion evidence (Starling, 2026-07-28): the worktree-hygiene
rule's broad coordination-class exemption allowed a tracked plan edit to
ride the shared primary and collide with the convergence lane (the F-83
shape). The cure — work products to worktrees, coordination branch for
shared state only — is what makes a rotation cheap enough to be
routine.

## Related Surfaces

- [`no-parallel-long-lived-branches`](no-parallel-long-lived-branches.md)
  — the sibling discipline for work branches; this rule bounds the ONE
  sanctioned long-running-shape branch the fleet shares.
- [`worktree-hygiene`](worktree-hygiene.md) — where work products start;
  the exemption class that founding-instance evidence showed must stay
  narrow (genuine shared coordination-home state only).
- The primary checkout's branch never moves outside this rotation (fleet
  doctrine: new work starts in worktrees); the tree-preserving cut at the
  convergence moment is the one sanctioned movement.
- [`continuity-surface-commits-as-orphans`](continuity-surface-commits-as-orphans.md)
  — continuity mechanics across the rotation boundary.
- [`design-work-for-small-prs`](design-work-for-small-prs.md) — the same
  small-surface economics, applied to the coordination estate.

## Enforcement

Behavioural at the cut and at session-open (the branch name IS the
check input: stamp date vs now). The practice fitness check is the
natural future home for a mechanical past-trigger notice; adding it
is deliberate follow-on work, not part of this rule's landing.
