# Start right: the team bootstrap

Part of [the `start-right` skill](../SKILL.md). Read this when a team is expected or another live seat is observable, before any source claim.

## Team Bootstrap

After the core's foundation is complete, establish a session-local operating
contract. Keep it lightweight and revisable.

## First Moves (ordered, non-negotiable)

Every participating agent in every team session executes these moves in
order, before any non-planning source edit. A solo seat runs the subset `choosing-the-mode.md` names:

Moves 1 and 2 install the team's visibility surface — incoming (the comms
watcher) and outgoing (the heartbeat). Their _value_ is context-contingent
per
[`collaboration-is-value-contingent`](../../../../.agent/rules/collaboration-is-value-contingent.md):
the incoming-awareness monitor is near-universally justified and must not be
mis-filed as ceremony and skipped, while the outgoing heartbeat's value
depends on a consumer — the PDR-078 §4 consumer-absent exemption suspends it
when no consuming peer is observable (a solo session, or a live owner/coordinator
detecting retirement directly), with n=2 owner-visible mode (PDR-082, Adopted)
the special case. Run both unless that exemption applies.

1. **Start the all-channels comms monitor** (see
   [`.agent/rules/comms-all-channels-watcher.md`](../../../../.agent/rules/comms-all-channels-watcher.md)
   — required precondition for incoming visibility; the agent sees every
   event the team emits). **An ArcAngel / rapid-comms channel watcher
   never substitutes for this canonical watcher: any session that opens a
   watcher on an ArcAngel channel MUST also be running this all-channels
   canonical comms watcher.** ArcAngel carries dialogue only. Heartbeats,
   comms-carried commit intents, owner gates, and team-bootstrap events live
   on the canonical stream; claims and commit-queue state are separate
   canonical coordination surfaces that still require their own reads. A
   session tailing only ArcAngel is therefore blind to coordination that
   matters. The two watchers are paired, always (see
   [`.agent/reference/arc-rapid-communication.md`](../../../../.agent/reference/arc-rapid-communication.md)
   §Protocol). After arming the watcher, confirm it mechanically:
   `pnpm agent-tools:collaboration-state -- comms assert-watcher-live
   --platform <p> --model <m>` exits non-zero with a fix instruction if no
   live heartbeat is found (F-95). This is a check, not just a pause — and
   `claims open` (move 7) independently refuses to stake a claim into a
   populated registry while blind to comms, so the visibility guarantee holds
   even if this check is skipped. Both gates require the heartbeat's recorded
   absolute comms source to match the canonical coordination-home stream; a
   relocated heartbeat from a decoy watcher does not attest visibility. On
   Codex, keep this root-identity watcher
   running even after adding the distinct
   [`NOTIFY` relay child](../../../../.agent/rules/use-monitor-for-event-driven-wake.md#codex-notify-session-relay):
   the relay's separate identity/cursor can wake the root, but its heartbeat
   cannot attest the root to either F-95 gate. The two watchers have different
   jobs and neither substitutes for the other.
2. **Start the liveness heartbeat cron** (see
   [`.agent/rules/liveness-heartbeat-cron.md`](../../../../.agent/rules/liveness-heartbeat-cron.md)
   — required precondition for outgoing visibility; the team sees every
   active agent's continued presence at ≤4 min cadence, distinguishing
   live agents from retired ones).
3. **Post a team-start report** broadcast (§1 — §1 is the umbrella
   "Register Presence" section that owns the broadcast format AND the
   coordination rules; the broadcast declares identity, foundation
   status, intended boundary, inherited working-tree status, heartbeat
   cron status, and any preferred cycle). The boundary the report states
   is derived from the owner's words, whatever channel delivered them (a
   coordinator's relay of the owner's directive carries the owner's
   authority and is the standing default, PDR-064 §Relayed directives), and
   from nothing else: a peer's own routing can narrow that boundary, never
   widen it, and a peer confirming a seat's reading of the owner's words is
   not evidence for the reading (a seat spent fifteen minutes on a widened
   reading a peer had confirmed, 2026-10-02).
4. **Wait for peer team-starts** to surface, then coordinate cycle /
   boundary assignment via comms (§1 cycle-overlap coordination rule
   and singleton-lane coordination rule).
5. **Verify the inherited working-tree state with ONE elected
   gate-runner** (`inherited-tree.md` — required whenever any agent's team-start reports
   a non-clean inherited tree). One agent runs the relevant gates against
   the inherited state and posts a gate-state report to comms; all other
   agents wait for that report before opening source claims. No agent
   starts source work until the gate-state report is observable in
   comms. **This step structurally requires coordination and
   communication to be the precondition for work-start.**
6. **Suggest the user run `/rename`** per the rule at `commitments.md` §"Session Title — `/rename` Suggestion".
   The team-shaped intent-clarity moment is **coordination-resolution**
   (immediately after move 4 settles cycle / boundary assignment and
   move 5 reports a green inherited tree, or after the team has
   coordinated a non-green response with the owner), not session-open
   as in solo sessions. The rename must be surfaced BEFORE any
   significant implementation, source claim, or staging operation in
   move 7.
7. **Open the work claim** in `active-claims.json` for the agreed
   boundary only after cycle/boundary coordination resolves, the
   gate-state report is observable, and the rename suggestion has been
   surfaced. Pass the agreed coordination role via `--role <role>`
   (director, peer, marshal, curator, implementer, ...) so the team
   shape is resolvable from the registry by peers and glance surfaces
   (such as the statusline session-shape indicators); the vocabulary is
   open and honest-by-convention. **If the claim being picked up carries a
   `handoff_record_path` field**, read the named handoff record under
   `.agent/state/collaboration/handoffs/` end to end BEFORE any source
   edit or comms post — this is a mid-cycle pickup per PDR-063 and the
   record's four named sections (current edit state, in-flight
   reasoning, decisions made, decisions deferred) carry the substance
   the prior agent froze at retirement (ADR-182 §Skill amendments). Take
   over the row with `claims adopt --active <active-claims-path> --claim-id
   <id> --platform <p> --model <m>` — it rewrites the claim's `agent_id` to
   your identity in place (never a duplicate row, never a hand-edit); the
   retiring agent records the pointer with `claims set-handoff --active
   <active-claims-path> --claim-id <id> --path <record>`. Worked
   instance (2026-09-03): the owner's word started a succession; the
   outgoing seat wrote the record
   (`01e418de-vesta-rides-solstice-to-chinook-seeks-cloud-2026-09-03.md`)
   and the successor adopted the claim against it — the PDR-063
   §Deliberate succession path, landing through exactly this pickup
   contract.
   **An adopted claim gets its PREMISE recomputed at adoption, not just its
   ownership**: verify first-hand that the work the claim names is still
   live and undone before continuing it (worked instance 2026-08-13: a
   claim adopted at succession survived three freeze blocks while its
   premise — a PDR to author — had completed nine days earlier as PDR-136;
   the stale-held claim is the registry's cousin of a stale board reading).
   **If a coordinator pre-positioning event is already in the comms
   stream naming this agent as the incoming coordinator** (PDR-064
   Moment 1), the team-start broadcast in move 3 may declare
   intent-to-coordinate, but coordinator authority does not transfer
   until this agent broadcasts a distinct active-acknowledgement event
   (PDR-064 Moment 2) — see `handoffs.md` "Coordinator Handoff (Two Moments)".
8. **Proceed with the work** under the team cadence (`team-cadence.md` §5) and traceability discipline (`team-cadence.md` §4).

Source-claim opening BEFORE coordination resolves is the recurring
failure mode this order exists to prevent — see the singleton-lane
coordination rule in §1 and the cycle-overlap coordination rule below.
Source-work starting BEFORE the inherited-tree gate-state is verified
is the second failure mode this order exists to prevent — see `inherited-tree.md`.
Silent agent retirement going undetected by the team is the third
failure mode this order exists to prevent — see
[`.agent/rules/liveness-heartbeat-cron.md`](../../../../.agent/rules/liveness-heartbeat-cron.md).

Before bundling work into one queue intent, commit, or push window, apply
[`ship-independent-coordinate-dependent`](../../../../.agent/rules/ship-independent-coordinate-dependent.md):
independently shippable fixes should land and expose their impact artefact
before coordination-dependent substance, unless the owner explicitly asks to
optimise for a combined push. Where push-window hold lines are in use, a hold
stands on the line alone until its push-done or release, even when the holder
has stopped; and a report written for a live peer is recomputed at the moment
of posting, never at drafting (2026-10-02).

## 1. Register Presence

Each agent posts a short team-start report **before any source claim** and
before non-trivial work:

```text
Team start report:
- Identity:
- Foundation: complete / blocked by <path or command>
- Heartbeat cron status: started <cron_id or monitor task_id> / blocked by <reason>
- Inherited working-tree status: clean / non-clean (paths listed)
- Intended boundary: <files / paths / behaviour the agent expects to own>
- Claim status: none yet / pending team coordination / open <claim_id>
- Useful capability:
- Constraint or risk:
- Preferred boundary, if any:
- Gate-verification offer: willing to run inherited-tree gates if elected / observing only
```

`Intended boundary` is a non-binding declaration of _where_ the agent expects
to work; `Claim status` reports the live registry state. `Heartbeat cron
status` reports the
[`liveness-heartbeat-cron`](../../../../.agent/rules/liveness-heartbeat-cron.md)
precondition's live state — the cron or monitor task id makes the
heartbeat surface auditable; `blocked by` explains any gap and the
recovery plan. `Inherited working-tree status` is the agent's
observation of `git status` at session open; the team uses these reports
to decide whether `inherited-tree.md`'s gate-verification fires. `Gate-verification offer`
declares willingness to take the elected gate-runner role; the team uses
this to coordinate the election in `inherited-tree.md`. Role labels in `team-responsibilities.md` are examples, not doctrine — describe the boundary first and pick a label
that fits.

**Singleton-lane coordination rule** (added 2026-05-20 per singleton-lane
remediation plan §WS1; reframed 2026-05-21 to dialogue-over-competition
vocabulary). When the owner has launched identical `start-right` prompts to multiple agents AND the next safe step on the relevant thread
is a narrow single-owner source slice (a singleton lane), the team-start
report is the coordination surface, not the claim. Concretely:

- An empty `active-claims.json` at session open means _"no team visible
  yet"_, NOT _"safe solo ownership of the singleton slice"_. Other
  identically-prompted agents may be in the same window and have not yet
  reached the registration step.
- A named peer in the owner's prompt can arrive after the first live
  registry and comms checks. Keep the all-channels watcher alive through
  final closeout, treat early solo analysis as provisional, and run a final
  comms reconciliation before claiming completion. If the named peer appears,
  explicitly map their findings against yours as accepted, partially accepted,
  or deferred rather than letting the first private review become the whole
  story.
- Each agent posts presence with `Claim status: none yet / pending team
  coordination` before opening any source claim on the singleton lane.
- An agent may open a source claim on the singleton lane only after one of:
  (a) all participating agents have posted presence and the team has
  coordinated exactly one agent to the source slice (first-broadcast
  establishes context; the agent who posted earliest is the natural owner
  by convention unless the team coordinates otherwise);
  (b) a documented team-routing lease exists (claim with
  `team_routing_required: false`, see WS2); or
  (c) sufficient time has elapsed that the agent reasonably concludes no
  team is present — the silent default, used with care because the failure
  mode is duplicate parallel claims.

Normal solo work and broad parallelisable work (where overlapping claims
are safe because the surfaces don't conflict) are unaffected by this rule;
the coordination contract applies only to singleton-lane work.

**Cycle-overlap coordination rule** (added 2026-05-21 from worked
precedent on the WS2.2 ↔ WS3.2 parallel pair; reframed 2026-05-21 to
dialogue-over-competition vocabulary). When two or more agents declare
overlapping intent on the same cycle / boundary in their team-start
posts, the team coordinates a complementary-boundary split through
dialogue. The substantive shape is **boundary clarification through
communication**, not a contest with winners and losers:

- **First-broadcast-establishes-context**. The agent whose team-start
  has the earliest `created_at` timestamp is the natural owner of the
  cycle by convention. This is a deterministic tie-breaker for when
  dialogue alone would loop, not a victory condition; the substantive
  coordination happens in the dialogue itself. Source authority is the
  comms event's `created_at` field, not any agent's self-reported memory.
- **Agents with overlapping intent adopt complementary boundaries in
  broadcast-arrival order**, picking from the remaining parallel-safe
  alternatives the opener / plan named. Each agent posts a follow-up
  event naming (a) the cycle whose context they now clear for the
  first-broadcaster, (b) the complementary cycle they now intend, and
  (c) the architectural rationale (if any) — framed as collaboration,
  never as personal-preference or competition.
- **No agent opens a source claim on a cycle with unresolved overlapping
  intent** until the team has coordinated complementary boundaries in
  comms. Team-start posts are the coordination surface; the claim is
  the commitment.
- **Equal-strength rationales do not stall the coordination chain** —
  first-broadcast-establishes-context resolves the boundary assignment
  cleanly so the team can proceed; the substantive design conversation
  can continue inside the chosen cycle's reviewer cadence.

Worked instance: in the 2026-05-25/26 n=2 enforcement bundle,
Torrid Firing Spark's Lane B team-start broadcast at
2026-05-25T21:52Z established the cycle context before Feathered
Winging Cliff's A1 broadcast. The agents used that ordering to
settle complementary boundaries through dialogue without owner
mediation.

This rule covers the parallel-pair case (multiple cycles available,
shared interest in who takes which). The singleton-lane coordination
rule above covers the single-owner case (one slice, N agents arriving).
Both reduce to: **team-start broadcast is the coordination surface;
source claims open only after the team has coordinated complementary
boundaries.**
