# Start right: mid-cycle retirement and the coordinator handoff

Part of [the `start-right` skill](../SKILL.md). Read this when the owner calls a handoff of in-flight work, or a coordinator or other singleton role changes hands.

## Mid-Cycle Retirement (distinct closeout mode)

Mid-cycle retirement is a distinct closeout mode alongside the
natural-boundary closeout of `closeout.md`, governed by
[PDR-063](../../../../.agent/practice-core/decision-records/PDR-063-mid-cycle-retirement-protocol.md)
with its substrate under `.agent/state/collaboration/handoffs/` (the
handoff-record convention in [`.agent/state/README.md`](../../../../.agent/state/README.md)).
It fires when the owner calls a handoff of a seat's in-flight work
to a successor before the natural boundary it was heading for.
Natural-boundary closeouts continue to use that contract unchanged. **The owner starts every handoff** (PDR-063 §Deliberate
succession): in-flight state hands over through the five steps below
plus claim adoption; an at-rest lane hands over tracked-surfaces-only
with no claim to adopt.

**Context readings never stop a seat** (PDR-063 §Context readings
never stop a seat, which governs; the owner's word to every seat,
2026-09-25). A seat works through every threshold with its records
current. An owner-called compaction gets the drill and resumes on the
owner's word; a platform compaction gets no drill, and the seat
re-arms and carries on. PDR-052's floor defers only directive-file
edits, until after the next compaction.

**Authority (PDR-063 §Retirement authority):** the owner calls every
handoff. With no live recipient for step 4's directed event
(schema-required `to`), the no-recipient variant applies: a broadcast
pending-handoff announcement carrying the record path; the successor
picks up via claim adoption (PDR-063 ruling 3). A COORDINATOR seat's
handoff runs the PDR-064 intersection's combined order (its steps
2–6, Moment 1 interleaved; step 7, Moment 2, is the receiving agent's
later pickup action; see §"Coordinator Handoff (Two Moments)",
subsection "Intersection with PDR-063", below), never the bare Steps
2–5 block.

**The five-step protocol** (PDR-063 §Decision is authoritative; this
SKILL names the protocol shape and points at it):

1. **The owner calls the handoff.** The seat never starts one itself.
2. **Freeze work-in-progress to a structured handoff record** under
   `.agent/state/collaboration/handoffs/` naming the four required
   sections — _current edit state_, _in-flight reasoning_, _decisions
   made_, _decisions deferred_. The record is a first-class artefact,
   content-addressed by `claim_id`, retained until the claim closes. The
   directory is gitignored in both estates, so the file stays on the machine
   that wrote it: a Director absorbing a closeout homes the record's text on
   the thread record beside its boundary entry (done for three seats'
   handoffs, 2026-09-29; one instance).
3. **Extend the active claim** by setting the optional
   `handoff_record_path` field on the active-claims entry pointing at
   the new handoff record. No other schema field changes; existing
   readers ignore the field without breakage.
4. **Hand off via a directed comms-event** carrying `message_kind:
   "mid-cycle-handoff"` per ADR-182 §"Comms-event message_kind value"
   — when a live recipient (successor or coordinator) exists. With no
   live recipient, the transport exception applies (PDR-063 ruling
   3): a BROADCAST pending-handoff announcement instead, and pickup
   via claim adoption. Either event body carries the claim
   identifier, a pointer to the handoff record, a ≤200-word human
   summary, and the retiring agent's identity tuple per PDR-027.
5. **Retire** with a final retirement broadcast on the existing
   team-cadence shape, naming the handed-off claim and the receiving
   agent (if known) so the team sees the retirement is not abandonment.

The receiving agent's pickup contract is named in `team-bootstrap.md` §"First Moves" move 7:
read the handoff record before any source edit. The
`mid-cycle-handoff` `message_kind` is reserved for cycle-claim
handoffs and **may not be used for coordinator role transitions** —
those use the two-moments shape below.

## Coordinator Handoff (Two Moments)

Coordinator role transitions have two distinct moments per
[PDR-064](../../../../.agent/practice-core/decision-records/PDR-064-coordinator-handoff-two-moments.md);
conflating them creates a coordinator-less window the team cannot
detect. Inside the authority window, from Moment 2 of acquiring the role to
Moment 1 of releasing it, what a coordinator holding the Director role
writes to the stream as it happens is
[PDR-075](../../../../.agent/practice-core/decision-records/PDR-075-director-substrate-writing-discipline.md)'s
discipline: rulings and owner-decision answers go on the stream when they
occur, so a successor reads the stream and the handoff record stays small.

**Moment 1 — Pre-positioning (information transfer only).** The
outgoing coordinator broadcasts a `narrative` event with the
conventional title _"Coordinator pre-positioning: \<outgoing\> →
\<incoming\>"_ carrying the team roster, slice state, outstanding
work, standing notes, and the proposed incoming coordinator (or the
criteria for self-selection if not yet known). Pre-positioning is
information transfer only — the outgoing coordinator retains all
routing authority, all scheduled coordinator-loop ticks, all
reviewer-dispatch authority, and all commit-window mediation
authority.

**Moment 2 — Active-acknowledgement (authority transfer).** Authority
transfers only when the incoming coordinator broadcasts a distinct
active-acknowledgement event with the conventional title _"Coordinator
role acknowledgement: \<incoming\> from \<prior\>"_, referencing the
pre-positioning event via `in_response_to`, naming the prior
coordinator, and declaring the cadence the incoming coordinator will
adopt. The outgoing coordinator continues to hold authority until this
broadcast lands in the comms stream — with PDR-064's one forced
exception: a retirement the owner calls under PDR-063 §Retirement
authority ends the session before Moment 2 can land; the Step 5
retirement broadcast then returns coordination authority to
the OWNER explicitly, the role context rides the (re-broadcast if
stale) Moment 1 pre-positioning event, and the next coordinator is
owner- or team-designated at pickup — never silently assumed.

**Cron / cadence boundary.** Any coordinator-cadence cron, scheduled
wakeup, or persistent monitor owned by the outgoing coordinator
**continues to run through Moment 1**, **ends at Moment 2**, and
**never goes dark between them** within the same role-authority
window. Cancelling the cadence at Moment 1 is the proximate cause of
the coordinator-less window this rule structurally cures. One
carve-out (PDR-064's forced exception — its authority-invariant
bullet): session-scoped cadence
surfaces cannot outlive an authorised forced retirement — the Step 5
broadcast stands them down BY NAME, and the empty-slot surfacing
duty rides the (re-broadcast if stale) Moment 1 pre-positioning
event to the owner-designated pickup.

**Singleton-authority roles beyond coordinator.** The same two-moments
discipline governs any singleton-authority role — notably the
`commit-warden` (the one owner of `git:index/head`). The invariant is
**exactly one holder at all times**: never zero (a gap — for a coordinator,
work goes unrouted; for a warden, commits stall) and never two (a collision —
contending pre-commit gates, the singleton-per-window violation). The
outgoing holder's claim and window close only once the incoming holder's
claim is open and their active-acknowledgement has landed. Worked instance:
the 2026-06-06 commit-warden handoff (Dusky → Pearly) — the outgoing
warden's `git:index/head` claim closed as the incoming warden opened theirs
and broadcast the takeover, the outgoing warden's acknowledgement mirroring
Moment 2.

**Intersection with PDR-063.** When the owner calls the outgoing
coordinator's handoff mid-cycle, BOTH protocols fire. The
per-claim cycle handoff uses the `mid-cycle-handoff` `message_kind`
(PDR-063 Step 4 / ADR-182); the role-level pre-positioning is a
distinct `narrative` broadcast covering coordinator-role context
(which is broader than any single cycle claim). The two are distinct
events — the handoff record carries cycle-claim substance; the
pre-positioning event carries coordinator-role substance. **Do not
use `mid-cycle-handoff` for coordinator role transitions.** The
combined ORDER is PDR-064's: the owner's call (Step 1; a redirect
EXITS here) → WHEN an open
cycle claim exists: freeze its record (Step 2) and extend the claim with
`handoff_record_path` (Step 3 — before any transport whose pickup
relies on adoption) → Moment 1 pre-positioning broadcast → PDR-063
Step 4 under the same open-claim condition (directed to a live
receiver, else the broadcast pending-handoff transport exception) →
Step 5 retirement broadcast → the incoming coordinator's Moment 2 at
pickup. A coordinator with NO open cycle claim runs only Step 1 (the
owner's call) → Moment 1 → Step 5; the incoming coordinator supplies
Moment 2 at pickup — the claimless path never bypasses the owner's
call.

The Director snapshot is a record, never a roster: Forge herds Vapor found that "the Director
snapshot names past seats; live comms shows their closeout, so it is not a roster", so the live
roster is read from the comms stream and the claims registry (the seat's reading of 2026-09-24,
event 9abff88d).
