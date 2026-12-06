# Graduate: draining buffers, rescue sets and moving a range

Part of [the `graduate` skill](../SKILL.md). Read this in a dedicated pass, before the first buffer item is read; in any mode, before any act that moves, renames, archives, parks, supersedes or replaces a buffer source or a range other files point at; and when a discovery-run rescue set is intake.

## Drainable Buffer Protocol

Drainable buffers are flow-control surfaces. In
`dedicated-knowledge-curation`, "empty" means every item in the selected buffer
has a recorded disposition. It does not mean the content was moved into an
archive, made smaller, split into another buffer, renamed, or hidden from the
live surface.

The fitness report surfaces these as its **Drainable buffers** disposition group
(ADR-144 Amendment Log, 2026-06-15), the buffer-inventory starting point for this
protocol. Buffer identity still follows the role, not the report's grouping — the
next paragraph governs.

Buffer identity follows the role, not the filename. Split, child, adjacent,
dated, windowed, backlog, or so-called shard files still count as part of the
same buffer inventory until their items are dispositioned. Do not exclude a file
from the buffer count merely because it was moved under a directory, given a
smaller date range, or labelled as a shard.

Do not create new drainable-buffer child files as a capture, overflow,
decomposition, or fitness-management strategy. New pending-graduation capture
belongs in the canonical register, and existing child files are legacy recovery
debt to inventory and drain in place. If a source item is too large to process
in one sitting, record item-level disposition progress in a ledger; do not make
another buffer file to stand in for that work.

For each buffer item, read the source, understand the substance, route it, and
**classify its disposition as you go** — this is reasoning, not a record to
persist:

- `graduated` - durable home created or updated (verify it is there).
- `duplicate` - already represented in a durable home (verify it is there).
  **Recurrence check ([PDR-098](../../../../.agent/practice-core/decision-records/PDR-098-doctrine-traction-firing-detection-response.md)):**
  before treating an already-homed concept as a routine duplicate-removal, ask whether it has
  **recurred despite its home** — multiple instances across field-notes rotations or comms events, or the
  owner re-raising the same correction. A recurring-despite-home concept is NOT a silent duplicate: the
  recurrence is first-class evidence that the home's *mechanism is not firing* (the home is passive
  guidance and loses at the action moment — `passive-guidance-loses-to-artefact-gravity`). Route it to
  the doctrine-traction mechanism lane (PDR-098's empty quadrant / the semantic-pathogen inventory in
  `action-time-structural-interrupt-design-space.plan.md`)
  as recurrence evidence, THEN remove the duplicate instance. Deleting the duplicate without capturing
  the recurrence throws away the exact signal that forces the mechanism decision — which is why the
  same corrections keep recurring. (This step gives recurrence-capture a *defined firing moment* at the
  drain; the action-time *mechanism* PDR-098 leaves open is the design lane, not this step.)
- `rejected` - decided not worth a durable home (no longer valid, too thin, or
  superseded), with the reason.
- `carried-forward` - still valid but not drainable in this pass, with trigger
  and next action. This is valid for honest mid-pass handoff or
  `session-completion`; it is not a final completion state for an owner goal
  that asks to continue until buffers are empty.

Per [`permanent-doc-is-the-consolidation-record`](../../../../.agent/rules/permanent-doc-is-the-consolidation-record.md),
do **not** write these dispositions into a durable ledger, adjacent disposition
note, curation report, or count line. The commit and the permanent home are the
record; a ledger restating "item X went to home Y" is accounting, not value.

**Pre-archive verification gate**: before any command or edit that moves,
renames, archives, parks, supersedes, or replaces a live buffer source, stop and
**verify the substance is live in its permanent home** — read the home, confirm
it is there. That in-context verification is the knowledge-preservation screen;
do not create a ledger to record it. Do not frame the action as making a fitness
check pass; the action is conserving and homing knowledge.

In a chain of pull requests, a drain rides the PR that carries its home or lands after that
PR merges, never before: on 2026-09-06 two distilled entries and a register row were drained
on a buffers PR ahead of their homes on a skills PR, and a reviewer caught the window in
which no landed state held them; on 2026-09-07 two register entries were drained whose
target homes had not yet been written, and were restored at review.

**A buffer too large for one sitting is read whole, in halves, never sampled.** List its
headings, read each half, and keep one analysis table per buffer in the session's state
directory (lesson, verdict, home or reason), with one row for each bullet of the buffer so that
a bullet with no verdict shows, and with a closed verdict vocabulary: homed,
superseded, tracked (lives in code or a plan), released (state of its day), unhomed, private
(the owner's), check. Test every unhomed verdict by a probe of the doctrine paths at the
default branch, a regex batch with a known-positive control term first (the control shows the
probe reaches the doctrine, never that a lesson is absent), matched on short distinctive terms
because a phrase wraps across lines and is paraphrased; then read the likely homes the probe
points at before the verdict stands. The probe covers the whole of `.agent` and `docs`, less
the buffers, archives, state, experience, reports and research: a probe that names directories
leaves one out. The probe asks whether a lesson has a home. It does not find standing text that
says otherwise, so before a clause is written, search also for the clause's subject (the thing
it is about, which the lesson's own words may not name) and read what the rules already say of
it.
The writes that survive are anchored scripts (dry, then apply) run on a lane branch, so the
home lands as reviewable bytes, and the buffer archives by proof only after those writes merge.
Three rotations of 1,706 lines yielded about 200 lessons and four writes this way
(2026-10-02). The table's verdicts are reasoning toward the protocol's disposition (graduated,
duplicate, rejected, carried forward), never the disposition or the record; the permanent home
and its commit remain the record (`permanent-doc-is-the-consolidation-record`).

**Checklist failure / anti-example**: archiving a buffer or source file before
reading, extracting, routing, and verifying the home is not curation. An
archive-only "drain" leaves the buffer live for completion purposes, even if
the fitness report becomes softer afterward.

**Fitness anti-pattern**: split, shard, archive, rename, or delete operations
performed primarily to change the fitness category are self-delusion, not
curation. Curation is verified by the homed substance and the commit, never by an
accounting record of what was moved.

## Discovery-Run Rescue Sets Are Intake Work-Lists

The corpus-analysis pipeline ([PDR-122](../../../../.agent/practice-core/decision-records/PDR-122-agentic-judgment-pipelines.md))
produces, per run, a committed discovery/salvage report plus a machine-readable
keep-set (a tier table). Those rescue sets are **first-class consolidation
intake**, equal to the capture buffers above, with one structural difference:
the report is an immutable point-in-time record, so its drain state lives in
the **owning plan's disposition workstream** (a plan-carried work-list), never
in edits to the report and never by copying the set into `distilled.md` — the
buffer cannot hold a corpus-scale set, and the committed table is already
durable.

- **Per-item protocol**: identical to the Drainable Buffer Protocol — read the
  entry (the tier table carries full pattern text), route the substance,
  classify `graduated` / `duplicate` / `rejected` as you go. A corroborated
  re-find is recurrence evidence by construction — apply the PDR-098 recurrence
  check before treating it as a routine duplicate.
- **Evidence-tiered order**: work the highest-evidence strata first —
  proven-real false kills and cross-regime disagreements, then novel keeps,
  then corroborated re-finds (whose `corroboratedBy` field names the exact home
  to verify-and-enrich).
- **Done**: every entry of the named rescue set dispositioned and the owning
  plan's workstream marked completed; any owner-gated stratum (e.g. a manual
  review tier) named explicitly as outside the workstream's done. Homes and
  commits are the record, as everywhere.

Worked instance: the 2026-07-02 salvage —
`discovery-run-salvage-report-2026-07-02.md` with its tier table, work-listed
by `corpus-analysis-salvage-and-topology-redesign.plan.md`.

## Sweep pointers into a moved range before moving it

A moved or archived range leaves its readers behind. PR #80 of 2026-09-08 (the
director-handoff disposition, in the estate that made the move) was a correct move that the Director
had read, and still paid seven review rounds after the YES, every finding a
real pointer into the moved range: a retained block's "below", a
next-safe-steps entry, a rule's provenance line, the archive's own relative
link, a snapshot's "homed here" for a contract with no other home, the
header's byte-equality claim after the link edit. Each stale pointer is a
reader misled, so each costs a round and the tail is geometric. BEFORE the
move, in one pass: grep the file name across `.agent` and `docs` and re-true
every hit; read the moved text's own self-references ("below", "above",
"this file", "stays here") from the reader's new position; re-resolve every
relative link from the new directory; sweep provenance lines in rules and
records and the identity-naming census rows; and if a contract lived only
in the moved or replaceable text, home it in a durable surface first. Then
the move lands in one round.
