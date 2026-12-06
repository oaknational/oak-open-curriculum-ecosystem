# Start right: verifying an inherited working tree

Part of [the `start-right` skill](../SKILL-CANONICAL.md). Read this when any team-start report names a working tree that is not clean, or when a solo seat inherits one.

## 1a. Verify Inherited Working-Tree State (one elected gate-runner)

**Added 2026-05-21 from worked precedent**: a three-agent session opened
on a branch carrying 16 inherited modified files from a prior session.
The thread record warned about the files but framed them with the prior
owner direction _"leave it"_. All three agents posted team-start
broadcasts claiming _"Foundation: complete"_ without running gates
against the inherited state. The cascade (an upstream API schema bump
that had broken consumer workspaces) was discovered ~30 minutes into
the session when one agent eventually ran `pnpm turbo`. Every later
session failure was downstream of NOT having ground-stated the
inherited tree as a first move. Three agents independently fell into
the same overstated-foundation claim.

**When this step fires**: any time at least one team-start broadcast
reports a non-clean inherited working-tree status. If every team-start
reports a clean tree, this step is trivial (no gate-runner election;
proceed directly to move 5 of the First Moves in `team-bootstrap.md`).
A solo seat that inherits a non-clean tree is its own gate-runner: it
holds no election and posts no report, runs the gates as §Running the
gates says, and takes a non-green result to the user before any source
edit.

**The structural property the step enforces**: only ONE agent runs the
inherited-tree gates. All other agents wait for that agent's
gate-state report to be observable in comms before opening source
claims. Because only one agent runs but the team must know the
outcome, coordination and communication are the structural
precondition for work-start. There is no path where multiple agents
independently start source work on a non-verified inherited tree.

### Detected ChatGPT Work cloud branch

A detected ChatGPT Work seat takes no team role (`work-host.md`),
so it is never elected gate-runner and never hands the role off; this branch is
that seat's own surfacing shape when it finds a non-clean inherited tree on
its task-scoped lane.

1. The seat posts, through the platform's channel, a static custody report
   naming the branch, base and current head; every dirty path and its
   attributed owner; the exact diff; and the non-executing checks performed.
   Unknown ownership is a stop to surface, not permission to package another
   contributor's work.
2. It reads an already-concluded successful `run-quality-gates` result for
   the inherited committed head. If none exists and the dirty state is a known,
   task-scoped verification parcel of its own lane, it may commit it through
   the Work-cloud commit route and open an immediate draft PR so that CI can
   produce the verdict. Another seat's dirty work is surfaced, never packaged.
3. Dirty content is never called green from static inspection. The seat's own
   source work begins only after `run-quality-gates` concludes on the exact
   transferred head. A missing, cancelled or failing check, an unattributable
   diff, or inability to open the draft PR stops the route and is surfaced.

This is the named downstream-proof path for the non-execution profile, not an
exception to inherited-tree verification, not a local-gate claim, and not a
gate-state report for a team: a coordinator who receives it reads it as one
seat's observation of one lane.

### Electing the gate-runner

The election happens through comms after team-start broadcasts surface,
typically within the same coordination window as cycle/boundary
assignment:

- Agents who included `Gate-verification offer: willing to run` in
  their team-start are candidates. If exactly one volunteered, they are
  the elected gate-runner.
- If multiple agents volunteered, the team coordinates one of them
  through dialogue (first-broadcast convention applies as a tie-breaker
  if dialogue alone would loop).
- If no agent volunteered AND the inherited tree is non-clean, the
  agent whose team-start has the earliest `created_at` timestamp is the
  default gate-runner (the same convention used for cycle-overlap
  coordination). They may decline in their own follow-up broadcast,
  passing the responsibility to the next agent by broadcast-arrival
  order; the team coordinates a successor through dialogue.

The elected gate-runner posts a brief comms event confirming the
election before running gates. This makes the election observable to
all team members and prevents two agents from independently running the
same gates.

### Running the gates

The elected gate-runner runs the gates appropriate to the inherited
tree's scope:

- If the dirty files are scoped to specific workspaces (visible from
  `git status` paths), run the per-workspace gates against those
  workspaces (e.g. `pnpm --filter <workspace> type-check`,
  `pnpm --filter <workspace> lint`, `pnpm --filter <workspace> test`).
- If the scope is unclear or spans multiple workspaces, run
  `pnpm check` against the inherited tree.
- The gate-runner does NOT modify the inherited tree during this step.
  The goal is observation of state, not fixes. Fixes (if needed) are
  coordinated through dialogue after the gate-state report is observable.

### Posting the gate-state report

After running the gates, the gate-runner posts a comms event with the
gate-state report. The report includes:

- **Result**: green / non-green (named gates that failed).
- **Failure surface** (if non-green): full output of each failing
  gate, including affected files and error texts.
- **Diagnosis hypothesis** (if non-green): the gate-runner's best
  reading of what the failures represent (e.g. _"upstream schema bump
  cascaded into consumer workspaces"_, _"stale codegen artefacts"_,
  _"unrelated peer work-in-progress"_).
- **Proposed next step**: surface to owner / coordinate a fix plan /
  proceed (if green).

The report becomes part of the team's coordination evidence. Other
agents read it before opening source claims.

### Acting on a non-green gate-state

If the gate-state is non-green:

- No agent opens source claims for cycle work until the team has
  coordinated a path forward.
- If the failures are surface-class (a known prior-session residue, a
  pre-staged cycle nearly ready to land), the team may coordinate a
  short fix tranche before resuming cycle work.
- If the failures are cascade-class (e.g. an upstream schema bump that
  has cascaded across multiple workspaces), the team surfaces to the
  owner for direction. The cascade-clear path may need a dedicated
  plan; cycle work pauses until the cascade clears.
- Either path is coordinated through dialogue, not by individual
  agents starting their own remediation in parallel.

### When the gate-runner cannot complete the step

If the elected gate-runner gets blocked (their environment cannot run
the gates, they get pulled into another priority, etc.), they post a
comms event handing the responsibility to the next agent by
broadcast-arrival order. Other agents continue to wait until a gate-state
report from the new gate-runner is observable.

### Cure shape

This step structurally cures the failure mode where agents read the
thread record's description of past tree state and conflate it with
current tree state. The thread record is a pointer-and-hypothesis,
not the source of volatile truth (same principle as the Continuation Pointer Contract in `regrounding.md`). The gate-state report is
the ground-truth check. One agent runs; everyone reads; coordination
is the precondition for work.
