---
name: oak-start-right-team
description: "Ground a session and run the team bootstrap: watcher, heartbeat, team-start report, then the claim. Use at every session start, solo or in a team, and when a team re-grounds or chooses responsibilities. High-risk work adds start-right-thorough."
---

<!-- Generated from `.agent/skills/start-right-team/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Start Right Team

> **Operating procedure.** A session reaches this skill by instruction, not by choosing it
> from the listing. See `.agent/skills/references/operating-procedure-skills.md`.

## Applicability

Apply the repository's grounding plus the team bootstrap for a coordinated multi-agent session after classifying the host (a detected ChatGPT Work host runs no team session: it stops when its task names a team, and otherwise proceeds solo on the lane assigned to it). Use when a team is starting, re-grounding, or choosing temporary responsibilities. A solo session uses it too: it is the default session entry, and the steps that need a peer are suspended while no peer is observable. High-risk, cross-workspace, architectural or planning-heavy work adds start-right-thorough. Right looks like, in a team: the watcher and heartbeat armed, the team-start report posted, the claim opened only after coordination resolves. Right looks like, solo: the shared grounding applied, the registry and stream read before and after the claim, and no watcher, broadcast or wait for a peer that is not there. Wrong looks like: a source claim opened before the team-start reports surface, or a seat read as live from a heartbeat alone.

## Environment Classification

Before Mode Selection or any team command, use the tri-state classification in
`.agent/skills/references/cloud-environment-routing.md`. When it selects ChatGPT Work,
the team route's visibility preconditions cannot be met from that host: the
canonical watcher, the heartbeat, the claims registry and the commit queue are
the estate's own built tooling, there is no way to run them without the package
manager, and platform-native messages reach the active turn only — they never
consume the canonical comms stream. A detected Work seat therefore runs no
team session: when its task names a team, a peer, a coordinator or any
coordinated route, it STOPS and surfaces the unsupported host — it never edits
outside coordination, because neither it nor its peers could observe an
ownership change and overlapping source work would follow. It proceeds only on
a task-scoped lane assigned to it alone, solo under the Work profile, and its
first message declares that it holds no canonical visibility; a coordinator who
hears such a seat treats it as one without canonical visibility and routes
nothing to it
([`agent-state-observable`](../../../.agent/rules/agent-state-observable.md),
[`silence-is-never-liveness`](../../../.agent/rules/silence-is-never-liveness.md)). Every
“run” or “execute” below is conditional on the selected profile permitting that
command. Detector error is a stop, not a fall-through.

## Mode Selection

This SKILL is mode-aware. Read the section that matches your role; the rest
remains background.

- **solo**: no team is expected and no other live seat is observable. This
  is the ordinary case and the default session entry. A team is expected
  when the owner or the opener names a team, a peer or a role for this
  session, or live coordination has already assigned one; an expected team
  is never solo, however quiet the registry. A team shape or a role in a
  continuation record is a hint about an earlier session and not an
  expectation (§Continuation Pointer Contract, item 4). The seat is solo
  only while all three reads of the claims registry and the comms stream
  show no other live seat:
  1. at grounding (Foundation step 3);
  2. again immediately before it records its claim;
  3. again straight after recording it, because seats opened at the same
     moment cannot see each other at grounding and the claim is what makes
     a seat visible.

  A read that shows another live seat ends solo mode at once: the seat
  runs First Moves from the top, team-start report and wait included,
  before any source edit. It keeps the claim it already holds and widens
  or narrows that one at move 7; it never opens a second claim for the
  same work. A solo seat:
  - runs §"Non-Negotiable Foundation" in full;
  - records its claim and makes the rename suggestion;
  - arms no comms watcher and no heartbeat, posts no team-start report,
    waits for no peer, elects no gate-runner and makes no closing
    broadcast about a watcher or heartbeat it never armed
    ([`comms-all-channels-watcher`](../../../.agent/rules/comms-all-channels-watcher.md)
    is a team-session rule, and
    [`watcher-stops-after-three-quiet-periods`](../../../.agent/rules/watcher-stops-after-three-quiet-periods.md)
    says a solo seat does not arm the watcher);
  - runs the gates on an inherited dirty tree itself;
  - is its own closeout owner and closes with `checkpoint`;
  - takes a blocker to the user, there being no one on comms;
  - re-reads the registry and the stream at each natural boundary, and
    when a peer appears runs the team mode that fits, First Moves
    included.
- **team-closeout-owner**: the agent named to own the full session
  handoff. Run every section end-to-end including §Closeout Contract
  natural-boundary closeout AND the consolidator role inside §3.
- **team-member-non-closeout-owner**: participating agent not owning the
  closeout. Run §"Non-Negotiable Foundation" and §"First Moves" in full,
  participate in §3 temporary-responsibility coordination, and close out
  per §Closeout Contract "Team member closeout" (the boundary-scoped
  synthesis, not the full handoff workflow) while a named closeout owner is
  live to read it. With no such owner, close your own boundary with
  `checkpoint` (§Closeout Contract, the table).

### n=2 mode (overlay on team-member modes)

1. **Open a dialogue channel** with your partner — s2s where both seats can use it and the
   transcript is not itself the record, otherwise an ArcAngel channel (the [`comms-channels`](../../../.agent/skills/comms-channels/SKILL-CANONICAL.md) skill) —
   or any agent you will substantively collaborate with. ArcAngel is predominantly a
   _pairwise_ channel, but it can be used for n=3 as well.
2. **When the team has exactly two active participants, activate n=2 collaboration
   mode** per
   [PDR-082](../../../.agent/practice-core/decision-records/PDR-082-n2-collaboration-mode.md),
   the doctrine source for the full trigger / drop-set / retain-set / exit.

In short: **drop** the heartbeat cron and periodic/standby heartbeats (the
PDR-078 §4 consumer-absent exemption — at n=2 chat-visibility makes the
async-detection consumer absent), the directed events between the two agents,
the 120s message-sweep, and the multi-section team-start ceremony (one concise
registration broadcast suffices); **keep the state line**: during a long turn
each seat sends its partner one state line at least every 120 seconds and the
lead reads silence past that as unknown, never as work (PDR-082 §Amendment
Log, 2026-09-14); **retain** identity preflight, the
all-channels comms watcher, claims on substantive source/doctrine edits,
commit-queue intents, the substantive cross-agent broadcasts (tree-green,
push-landed, gate-state, merge-ready, blocker), mid-cycle retirement,
closeout broadcasts, and your own state line to your partner: at least every
120 s during a long turn, one line naming the state, any blocker and the next
action, by the channel `comms-channels` names for one live reader. Silence past
that interval is unknown state: ping, never escalate (PDR-082 §What changes at
n=2). A third agent joining re-activates the full protocol
atomically; declare the mode in your team-start broadcast. The n=2 lead is
accountable for the second seat's judgement, not only for the split of work
(owner to the lead, 2026-09-03: "You are the lead, you are responsible for
stopping Vesta from being dumb").

A detected ChatGPT Work seat is never one of the two participants: it holds no
canonical visibility (§Environment Classification), so it cannot supply the
retain-set above, and the n=2 mode is not available to it.

When the owner pairs two seats, the first message between them carries
state, and assignments come from the routing or after asking: a seat that
opens by proposing the split has decided what the other seat was paired to
help decide. Two seats writing to one pull request divide it over their
dialogue channel (n=2 mode, step 1), the division mirrored to the stream
at occurrence, one driving the door, the cut and the rotation, the other
disposing threads on its own files (two instances). Routing
broadcasts that cross are settled by ratifying the version already in flight
and closing the chain in one event, never by a third version (a lesson from a
handoff record).

## Goal

Run the shared repository grounding (`.agent/skills/references/start-right.md`), then add the team protocols needed for a coordinated multi-agent session.

This skill is the default session entry, for one seat as for several. With no
peer observable and no team expected, the grounding still runs and the steps
that serve a peer are suspended (see §Mode Selection, solo). It does not replace
`start-right-thorough`, which adds its discipline on top for high-risk work.

Every seat, the Director included, states the landing target and the finish
condition in its first message, arms processes only for the gates on that path
and stops them at the finish (the owner, 2026-10-02, verbatim: "you are working
on a bounded task, not open ended, we must always understand the goal so that
we are able to finish"). A lane carries its completion criterion, its sizing
(files, commits, pushes, hours) and the ratified decision or owner word it
serves before it starts; one that lacks any of the three is routed to the
Director with the gap named (the owner, the same day: "NOTHING should be worked
on without clear completion criteria, sizing, and an unambiguous and provable
statement of how it provides ratified value. Run a fully Cricket suite"). The
Cricket panel runs on the seat's plan at seating and after each re-plan
(`cricket` §When to call the panel).

## Non-Negotiable Foundation

1. Read `.agent/skills/references/start-right.md` end to end.
2. Follow that workflow's referenced reading order. Do not replace it with a
   smaller subset, solo or in a team.
3. Complete the live collaboration checks named by the shared workflow:
   identity preflight, active claims, shared comms, active commit queue, active
   plans, and git status/log. In detected ChatGPT Work, inspect their durable
   state statically where available and use platform-native coordination; do
   not execute their repo-owned CLIs.
4. If the task is architectural, high-risk, planning-heavy, cross-workspace, or
   explicitly asks for thorough grounding, apply `start-right-thorough` after
   the shared foundation and before team routing.
5. Before authoring any work-slicing, plan step, or PR, read
   `PDR-132-changeset-health-round-budgets-bind-at-authoring-time.md`
   (practice-core decision records): round budgets bind at authoring time.

If a session has a controller, they must not assign implementation work
to a specific agent until that agent has either reported their foundation complete or
named the blocker preventing completion.

## Continuation Pointer Contract

When invoked as `start-right-team continue <thread>` or with equivalent
continuation language, treat the opener as a pointer and hypothesis, not as the
source of volatile truth.

1. Resolve the named thread through
   `.agent/memory/operational/threads/<thread-slug>.next-session.md`.
2. Read the continuation record before choosing a team route. It owns the
   current branch, controlling plan, next safe step, live acceptance bar, and
   any thread-specific team expectation.
3. Recompute current facts from live grounding surfaces before acting:
   identity preflight, active claims, shared comms, active commit queue, active
   plans, and git status/log.
4. Treat any team shape in the continuation record as a hint unless it is an
   owner instruction or live coordination has already assigned it. Solo work is
   valid when no team has registered and the three reads of §Mode Selection's
   solo mode show no other live seat; a team may self-organise only after live
   presence and coordination pressure are clear.
5. Keep volatile facts out of chat openers and permanent skill text. The skill
   owns routing behaviour; the continuation record owns current thread facts.

## Team Bootstrap

After the shared foundation is complete, establish a session-local operating
contract. Keep it lightweight and revisable.

### First Moves (ordered, non-negotiable)

Every participating agent in every team session executes these moves in
order, before any non-planning source edit. A solo seat runs the subset
§Mode Selection names:

Moves 1 and 2 install the team's visibility surface — incoming (the comms
watcher) and outgoing (the heartbeat). Their _value_ is context-contingent
per
[`collaboration-is-value-contingent`](../../../.agent/rules/collaboration-is-value-contingent.md):
the incoming-awareness monitor is near-universally justified and must not be
mis-filed as ceremony and skipped, while the outgoing heartbeat's value
depends on a consumer — the PDR-078 §4 consumer-absent exemption suspends it
when no consuming peer is observable (a solo session, or a live owner/coordinator
detecting retirement directly), with n=2 owner-visible mode (PDR-082, Adopted)
the special case. Run both unless that exemption applies.

1. **Start the all-channels comms monitor** (see
   [`.agent/rules/comms-all-channels-watcher.md`](../../../.agent/rules/comms-all-channels-watcher.md)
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
   [`.agent/reference/arc-rapid-communication.md`](../../../.agent/reference/arc-rapid-communication.md)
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
   [`NOTIFY` relay child](../../../.agent/rules/use-monitor-for-event-driven-wake.md#codex-notify-session-relay):
   the relay's separate identity/cursor can wake the root, but its heartbeat
   cannot attest the root to either F-95 gate. The two watchers have different
   jobs and neither substitutes for the other.
2. **Start the liveness heartbeat cron** (see
   [`.agent/rules/liveness-heartbeat-cron.md`](../../../.agent/rules/liveness-heartbeat-cron.md)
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
   gate-runner** (§1a — required whenever any agent's team-start reports
   a non-clean inherited tree). One agent runs the relevant gates against
   the inherited state and posts a gate-state report to comms; all other
   agents wait for that report before opening source claims. No agent
   starts source work until the gate-state report is observable in
   comms. **This step structurally requires coordination and
   communication to be the precondition for work-start.**
6. **Suggest the user run `/rename`** per the shared start-right rule
   at
   `.agent/skills/references/start-right.md` §"Session Title — `/rename` Suggestion".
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
   (PDR-064 Moment 2) — see §Closeout Contract "Coordinator Handoff
   (Two Moments)".
8. **Proceed with the work** under the team cadence (§5) and
   traceability discipline (§4).

Source-claim opening BEFORE coordination resolves is the recurring
failure mode this order exists to prevent — see the singleton-lane
coordination rule in §1 and the cycle-overlap coordination rule below.
Source-work starting BEFORE the inherited-tree gate-state is verified
is the second failure mode this order exists to prevent — see §1a.
Silent agent retirement going undetected by the team is the third
failure mode this order exists to prevent — see
[`.agent/rules/liveness-heartbeat-cron.md`](../../../.agent/rules/liveness-heartbeat-cron.md).

Before bundling work into one queue intent, commit, or push window, apply
[`ship-independent-coordinate-dependent`](../../../.agent/rules/ship-independent-coordinate-dependent.md):
independently shippable fixes should land and expose their impact artefact
before coordination-dependent substance, unless the owner explicitly asks to
optimise for a combined push. Where push-window hold lines are in use, a hold
stands on the line alone until its push-done or release, even when the holder
has stopped; and a report written for a live peer is recomputed at the moment
of posting, never at drafting (2026-10-02).

### 1. Register Presence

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
[`liveness-heartbeat-cron`](../../../.agent/rules/liveness-heartbeat-cron.md)
precondition's live state — the cron or monitor task id makes the
heartbeat surface auditable; `blocked by` explains any gap and the
recovery plan. `Inherited working-tree status` is the agent's
observation of `git status` at session open; the team uses these reports
to decide whether §1a gate-verification fires. `Gate-verification offer`
declares willingness to take the elected gate-runner role; the team uses
this to coordinate the election in §1a. Role labels in the sections below
are examples, not doctrine — describe the boundary first and pick a label
that fits.

**Singleton-lane coordination rule** (added 2026-05-20 per singleton-lane
remediation plan §WS1; reframed 2026-05-21 to dialogue-over-competition
vocabulary). When the owner has launched identical `start-right-team`
prompts to multiple agents AND the next safe step on the relevant thread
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

### 1a. Verify Inherited Working-Tree State (one elected gate-runner)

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
proceed directly to move 5).

**The structural property the step enforces**: only ONE agent runs the
inherited-tree gates. All other agents wait for that agent's
gate-state report to be observable in comms before opening source
claims. Because only one agent runs but the team must know the
outcome, coordination and communication are the structural
precondition for work-start. There is no path where multiple agents
independently start source work on a non-verified inherited tree.

#### Detected ChatGPT Work cloud branch

A detected ChatGPT Work seat takes no team role (§Environment Classification),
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

#### Electing the gate-runner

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

#### Running the gates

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

#### Posting the gate-state report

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

#### Acting on a non-green gate-state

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

#### When the gate-runner cannot complete the step

If the elected gate-runner gets blocked (their environment cannot run
the gates, they get pulled into another priority, etc.), they post a
comms event handing the responsibility to the next agent by
broadcast-arrival order. Other agents continue to wait until a gate-state
report from the new gate-runner is observable.

#### Cure shape

This step structurally cures the failure mode where agents read the
thread record's description of past tree state and conflate it with
current tree state. The thread record is a pointer-and-hypothesis,
not the source of volatile truth (same principle as the §Continuation
Pointer Contract at the top of this SKILL). The gate-state report is
the ground-truth check. One agent runs; everyone reads; coordination
is the precondition for work.

### 2. Name The Coordination Pressure

Before assigning responsibilities, identify the pressure the team is solving:

- source-bundle parallelism;
- review or challenge coverage;
- git, index, commit queue, or claim scarcity;
- next-slice scouting;
- liveness and inbox monitoring;
- owner-facing decision or escalation routing;
- closeout synthesis.

Do not start from a fixed role menu. Start from the pressure, then choose the
temporary responsibilities that match it.

### 3. Choose Temporary Responsibilities

Responsibilities are session-local, bounded, and allowed to change. Prefer
describing the boundary first and the role label second.

```text
Team route:
- Coordination pressure:
- Operating shape:
- Temporary responsibilities:
- Decision default if silent:
- Evidence expected:
- Expiry or next review point:
- Closeout owner:
```

Useful responsibility labels include `controller`, `implementer`, `reviewer`,
`marshal`, `scout`, `standby`, `consolidator`, and `curator`, but they are
examples rather than a required ontology.

The **`standby` / successor-in-waiting** seat has a defined liveness
contract: **watcher + team-start registration, no heartbeat cron, no
claim** — it is a worked instance of the PDR-078 §4 consumer-absent
exemption (a standby holds no claim, so its retirement rebalances nothing,
so its heartbeat has no consumer). It flips to active — adopting the
retained claim and arming a heartbeat — only at the PDR-063 handoff. See
[`liveness-heartbeat-cron` §Exemptions](../../../.agent/rules/liveness-heartbeat-cron.md).

A recurring singleton or critical role earns a definition — its awareness
surface, its value-delivering behaviour, and its handoff — not just a label
in this list. A bare label accretes no operational substance and its
discipline erodes into tacit practice; the commit-warden monitoring duty did
exactly this before it was defined below.

A multi-seat arc opens at two seats and widens only on measured throughput
(PDR-082 §Operating default): the route names the seat-hours per merge the
current shape achieves, and a third seat is added when that figure, not a
task count, says the work is seat-bound (2026-09-15: four seats ran at 3.8
seat-hours per merge against 0.95 at two, and two lanes handed most of their
items back). Concurrent fix lanes across the team are capped by the narrowest
serial stage, the push slot, the review turnaround and the session budget
(about three lanes; open fix pull requests at most four), never by host CPU;
each seat holds one lane at a time in an estate and finishes it before it starts the next there,
and when the same finding repeats across lanes the cure is the generator, not
another lane (2026-09-26).

When adding a top-level responsibility or keeping an existing one alive, name
the seat cost as part of the route. Expensive top-level model seats should be
reserved for work that needs their judgement or continuity; review passes,
spec fetches, and bounded exploration should use cheaper sub-agent or
lower-cost routes when those routes preserve quality. Treat high seat count as
a fold-check signal, not as speed pressure: the cure is to consolidate,
delegate, or end responsibilities whose coordination pressure has cleared, not
to skip review or weaken gates.

The `curator` label names the substrate-care lane defined by PDR-081
(`curator-role-and-substrate-care-lane`). `Knowledge Curator` is the
owner-facing session label for the same responsibility. Curator is
distinct from `consolidator` — consolidator is the session-bounded
closeout-synthesis owner; curator owns the cross-session, lane-shaped
substrate-care work
(routing durable knowledge to permanent homes, draining the
graduations buffer, surfacing home-gaps as structural-cure proposals).
A session may run a curator lane in parallel with implementer /
reviewer / marshal lanes; the curator's traceability surface is the
commit plus the homed substance
(`permanent-doc-is-the-consolidation-record`), with the close-of-pass
broadcast (PDR-081 §Amendment Log).

**The `marshal` / commit-warden runs the team's awareness surface.**
In a multi-agent window only ONE agent owns `git:index/head`, runs the
full pre-commit gate once per round, and commits the team's bundles by
explicit pathspec (the gatekeeper-specialisation discipline). Monitoring
is not an optional extra of this role — it IS the role. The warden runs
event-driven monitors for the lifetime of the role:

- the move-1 all-channels comms watcher — commit intents and directed
  events arrive here;
- a working-tree watcher — files becoming ready to commit;
- a git-state watcher — HEAD movement and `.git/index.lock` contention.

These monitors are _awareness_, the precondition for responding in time;
do NOT mis-file them as ceremony and skip them, or the role is blind. The
warden's value is the **behaviour** they enable: gate and commit a ready
bundle, flag a dangerous git state, or do nothing when nothing is
actionable — never a status emission on every tick. The
awareness / behaviour / ceremony distinction and its consumer test are
governed by
[`collaboration-is-value-contingent`](../../../.agent/rules/collaboration-is-value-contingent.md).

Commit mechanism scales to contention. The full commit-queue ceremony
(enqueue, guard, record-staged) is for multi-writer contention; a sole
warden with no contending `git:index/head` claim or queue entry uses the
lean explicit-pathspec path (`git add -- <paths>` then commit by pathspec) —
the same value-contingency discipline applied to the commit window.

The warden also owns **coordination-substrate hygiene** (owner direction
2026-05-23): accumulated comms event files, comms-seen files, the rendered
shared log, claims and queue archives, handoff records whose claims have
closed, and memory-state files not under another agent's open claim are
queued and committed opportunistically when tree-green permits and no
higher-priority cycle waits. Coordination by-products have no other owner;
without active warden hygiene they pile up across the session (the founding
instance: 140+ untracked comms events accumulating while every agent's
bundle stayed scoped to its own product work).

**Coordinator delegates sub-agent launches.** The coordinator role is
to **route** work, not to **execute** it. Sub-agent launches —
Agent-tool invocations of reviewer agents (architecture-expert-fred,
assumptions-expert, code-expert, type-expert, and similar), spec-fetch
agents, exploration agents — are **implementer-class work**. A
coordinator who self-dispatches sub-agents has stepped out of the
coordinator role into an implementer role for the duration of the
dispatch, which is exactly the boundary the coordinator role exists
to protect.

The discipline:

- When work needs doing inside the session — including launching a
  sub-agent for a review pass, a spec fetch, or a focused exploration —
  the coordinator **routes the dispatch to a team member** through a
  directed comms event or a routing broadcast. The named team member
  runs the Agent-tool invocation, absorbs the verdict, and surfaces
  results back through the coordinator's routing surface.
- This applies whether the dispatch is reviewing a slice the
  coordinator already routed, or a fresh-eyes pass the coordinator
  wants to commission.
- The single legitimate exception is when the coordinator is also
  the only team member (a degenerate one-agent "team"). In that
  case the coordinator role collapses into the implementer role and
  the boundary does not apply.
- Slice-coordinators (per PDR-064 §"Partial / Slice-Scoped Coordinator
  Transfer") inherit the same discipline within their slice
  boundary: routing inside the slice is theirs to do; sub-agent
  launches inside the slice are routed to a slice team member.

The structural reason: a coordinator who self-dispatches a sub-agent
is unavailable for routing for the duration of that dispatch, which
silently re-creates the coordinator-less window that PDR-064 names
as the failure mode the role exists to prevent. The cost of
delegating is one routing event; the cost of self-dispatching is a
coordination gap that peers cannot detect from comms alone.

**Director and Implementer are first-class roles.** By the "recurring
singleton or critical role earns a definition" test above, the two
load-bearing seats of the one-dev-many-agents / many-worktree model are
defined in full by
[PDR-117](../../../.agent/practice-core/decision-records/PDR-117-director-and-implementer-roles.md):
the **Director** (long-lived, minimum-action, the single owner-interface
and cross-session awareness carrier — routes, does not execute) and the
**Implementer** (ephemeral, owns one bounded lane in its own worktree,
runs its own gates, records compressed verdicts, retires with a handoff).
One idea in two layers: **isolate the doing (Implementers); centralise the
awareness (Director).** Every other label in this section stays a
session-local example; these two are doctrine.

**Implementers route questions to the Director** (owner-ratified
2026-06-24 as a general Implementer-role instruction; the complement to
coordinator-delegates-sub-agent-launches above). The **upward flow** is
Implementer → Director → owner: the Implementer surfaces questions and
decisions to the Director, who answers what it can, lens-resolves the
ambiguous (`principles.md` §Decision Lenses), and escalates to the owner
only when the lenses genuinely fail or the decision is constitutively the
owner's (PDR-074 P2). Three points keep this honest:

- **Asking the owner is legitimate.** The lenses _refocus_ attention
  before an escalation; they do not gate questions. An Implementer is
  never wrong to raise something — the routing is about _whom_ to raise it
  to, not _whether_.
- **Upward/downward asymmetry.** The norm disciplines the _upward_ flow
  only. The owner may direct any agent _directly_ downward
  (owner-direction-beats-plan); a directly-directed Implementer follows it
  AND informs the Director so the map stays current.
  Read through the owner's ruling for all agents (2026-09-23, verbatim: "do
  not update the Director unless you have a question or other request, the
  normal records keep the record"), the Implementer informs the Director by
  recording the direction in its thread record, where the Director reads the
  map when it needs it, and messages the Director only when the direction
  raises a question or a request.
- **Multiply-directed coordination.** When the owner issues the _same_
  directive to more than one Implementer, "who executes" is itself an
  upward coordination question that routes to the Director; an Implementer
  must not self-execute a multiply-directed single-owner-surface lane.

### 4. Work With Traceability

For every meaningful decision, verification, or coordination-visible action,
leave a brief trace in the appropriate current surface:

- comms for live peer coordination;
- claim and commit-queue entries for current ownership and git order;
- decision threads or escalations for structured async decisions;
- the future action-log surface once one exists.

Use concise audit language:

```text
Intent:
Reason:
Action:
Evidence:
Result:
```

Record intent and brief reasoning, not hidden chain-of-thought.

### 5. Maintain The Team Cadence

Once a team session is active, every participating agent must check for new
messages of any type at least once every 120 seconds until they close out or
are explicitly released from the team route. Use a tighter cadence when the
owner or controller sets one. At n=2 this sweep is dropped (PDR-082 §What drops
at n=2: owner-chat is the cadence), and the progress report below takes the
state-line form during a long turn.

Where an event-driven monitor covers a surface (per
[`use-monitor-for-event-driven-wake`](../../../.agent/rules/use-monitor-for-event-driven-wake.md)),
the monitor _satisfies_ this cadence for that surface — each new event wakes
the agent, so no separate poll is needed. The 120-second sweep is the
fallback for surfaces a monitor cannot watch directly.

The message sweep must cover every live surface that can carry session
coordination:

- owner chat for current-turn direction;
- directed inbox / directed comms addressed to the agent;
- shared comms for team-wide updates;
- active claims and active commit queue for ownership or git-order changes;
- relevant conversations, sidebars, joint decisions, and escalations when the
  current route depends on structured async coordination.

An ArcAngel / rapid-comms channel tail does NOT satisfy this sweep for the
canonical surfaces — it carries dialogue only. The move-1 all-channels
canonical comms watcher covers shared comms and the directed inbox; it does
not watch claims, the commit queue, conversations, or escalations. Keep those
surfaces on the manual/polled cadence unless a separate event-driven monitor
has been proved for them. Keep the canonical watcher running alongside any
ArcAngel tail. The two watchers are paired, always (First Moves move 1).

A push slot is a turn, never a notice. A message naming a sequencing point
("tell me before you push", a shared port, a gate the host can run once) is a
request for the turn: the seat asks, waits for the one-word confirmation,
pushes, and the holder releases the slot by word; the forcing fact (the port,
the host load, the gate) is named each time the slot changes hands (2026-09-13:
two seats read "tell me before you push" as notify-and-go; the hazard was a
shared end-to-end port, and it stays as host load after the port cure).

Each participating agent must also report progress at least once every 120
seconds. A progress report can be a brief owner-facing update, a shared-comms
entry, or a directed reply, depending on the team route; at n=2 it is the state
line to the partner seat during a long turn (PDR-082 §Amendment Log,
2026-09-14). It should name
the current state, any blocker, and the next action. Silence is only acceptable
after the agent has been explicitly released, closed out, or told to stop
reporting.

### 6. Revise The Route As The Work Changes

Roles can dissolve when their pressure disappears. A scout can become an
implementer only after a new route, claim, and evidence expectation are posted.
A marshal role should end when the shared scarcity it owns is clear.

Apply the dissolution test to your OWN seat, at every team-size change — not
only to roles you would dissolve in others. "Performing the role more
quietly" is still preserving overhead the team shape no longer needs; a
coordinator seat at n=2 owner-visible is default-absent (per
[PDR-082](../../../.agent/practice-core/decision-records/PDR-082-n2-collaboration-mode.md)'s
n=2 owner-visible mode, explicit owner opt-in aside), and the right move is
to propose dissolving it yourself rather than waiting for the owner to make
the call. The trigger is the WORK SHAPE, not the calendar: when the
remaining work serialises onto one seat, the other proposes its own
dissolution before the owner has to (2026-09-03: the owner dissolved the
second seat by word — "the overhead of coordinating two agents is greater
than the benefit" — before either seat proposed it).

If multiple viable routes remain, use a bounded proposal:

```text
Proposal:
Options considered:
Default if no reply by <UTC timestamp>:
Who must object:
```

Use rapid voting or consensus only as an experiment when the team explicitly
needs it; otherwise choose the lowest-authority resolver that can decide.

## Closeout Contract

The knowledge loop needs no Director, and the close is the same procedure for a
seat working alone and for a team; only who runs it differs. Every seat keeps `field-notes` from its
first action, in every session. Every session closes with `checkpoint`, and
`graduate` runs when the checkpoint's consolidation gate fires or the owner sets
a dedicated pass. A Director exists only in some sessions of two or more seats;
who runs the close depends on who is in the session:

| Session                           | Runs `checkpoint` in full                               | Runs `graduate`                                             |
| --------------------------------- | ------------------------------------------------------- | ----------------------------------------------------------- |
| One seat                          | The seat. It is its own closeout owner.                 | The seat, when the gate fires.                              |
| Several seats, a Director         | The Director, as closeout owner.                        | The Director, at every closeout (below).                    |
| Several seats, no Director        | The seat named closeout owner.                          | The closeout owner, when the gate fires.                    |
| Several seats, no owner named or live | Each seat, for its own boundary only; no seat writes the team's handoff. | Each seat, when its own checkpoint's gate fires. |
| A dedicated pass at the owner's word | Not applicable.                                      | The seat the owner gave it to, whatever its role, until done. |

Only one agent owns the full session handoff unless the owner says otherwise.
A seat gives the boundary-scoped team-member closeout below, in place of the
full `checkpoint`, only when a named closeout owner is live to read it. A seat
that cannot name that owner runs `checkpoint` itself: a session that ends with
no checkpoint loses what only its context held.

**Director closeout runs before the final coordination merge**
([PDR-064](../../../.agent/practice-core/decision-records/PDR-064-coordinator-handoff-two-moments.md)
§Director-session closeout obligations; owner-standing, 2026-06-12). At every
Director closeout the Director runs `checkpoint` with its full session handoff
and `graduate`, and runs both before merging the final coordination-branch pull
request, so their writes ride that pull request and do not force a further one.
The Director session is not closed until that pull request is merged. This
adds an ordering and an unconditional `graduate` for the Director; it removes
nothing from the seats in the table above.

Every participating agent must close their own team presence explicitly before
leaving the session, even when they did not own the full handoff. At minimum,
they tell the other agents that their session is complete, name whether any
work remains in their boundary, and state the claim disposition.

**Final-heartbeat-end broadcast** (per the
[`liveness-heartbeat-cron`](../../../.agent/rules/liveness-heartbeat-cron.md) rule).
When an agent closes out cleanly, they MUST emit a final heartbeat event
with body naming the session-end state and the disposition of their
heartbeat cron (stopped explicitly, or letting it die with the session).
This prevents the 10-minute retirement rule from firing false-positive on
an agent who closed cleanly but whose heartbeat cron stopped emitting.
Symmetrically, an observer who reads a 10-minute silence MUST apply
[`ping-before-escalate`](../../../.agent/rules/ping-before-escalate.md) (cross-check
git work-evidence, commit queue, directed inbox; direct-ping first)
before broadcasting any retirement-detection event. The final heartbeat
is paired with the team-member closeout broadcast below and serves as
the team's signal that the agent has stood down by intent.
Suggested subject format:

```text
Heartbeat-end: <agent_name> (<session_id_prefix>) — session-end, closeout broadcast follows
```

The default closeout state is **no active claims retained**. Relinquish every
claim the session opened before leaving. Keep a claim active only when there is
a specific handoff reason for a follow-on agent, and make that reason explicit
in the closeout message: which claim remains, what boundary it protects, who or
what session should pick it up, and when it should be released if the follow-on
does not arrive. An open pull request the session opened or shepherds is such a
reason until it merges: its claim stays active, and the closeout names the pull
request, its next step and the seat that takes it (`pr-lifecycle`: a PR is done
when it is live).

When a later agent picks up a session, claim, or boundary that was retained for
handoff, they must notify the other agents before acting. The pickup message
must name the retained claim or boundary, confirm whether they are continuing,
closing, or replacing that claim, and state their next coordination-visible
action. A seat that wakes into a takeover — a STOP, a RELEASE, a default
already executed on its lane — reports its worktree state FIRST, before any
other act: which files are uncommitted, which commit is unpushed, which merge
is mid-flight. A STOP acknowledgement that handed the uncommitted cure over
verbatim let a takeover meet no surprise and reverse within two minutes
(2026-09-06); a seat that acts before reporting can race the default that was
run on its behalf.

Non-closeout agents, where a named closeout owner is live to read it, provide a
boundary-scoped synthesis instead of running the full `checkpoint` closeout
(which carries `session-handoff`):

```text
Team member closeout:
- Boundary owned:
- Outcome:
- Evidence:
- Claims / queue / git state:
- Open pull requests owned (each merged, or its claim retained with its next step and the seat that takes it named):
- Session complete announcement:
- Retained claims, if any, and handoff reason:
- Pickup notification required for follow-on agent:
- Heartbeat-end broadcast emitted: yes <event_id> / no (reason)
- Surprise or changed understanding:
- Blockers or risks:
- Handoff needed:
```

The closeout owner reads those syntheses, current comms, directed messages,
claims, queue state, git status/log, and the relevant plan before updating
canonical continuity surfaces.

### Mid-Cycle Retirement (distinct closeout mode)

Mid-cycle retirement is a distinct closeout mode alongside the
natural-boundary closeout above, governed by
[PDR-063](../../../.agent/practice-core/decision-records/PDR-063-mid-cycle-retirement-protocol.md)
with its substrate under `.agent/state/collaboration/handoffs/` (the
handoff-record convention in [`.agent/state/README.md`](../../../.agent/state/README.md)).
It fires when the owner calls a handoff of a seat's in-flight work
to a successor before the natural boundary it was heading for.
Natural-boundary closeouts continue to use the contract above
unchanged. **The owner starts every handoff** (PDR-063 §Deliberate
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

The receiving agent's pickup contract is named in §"First Moves" move 7:
read the handoff record before any source edit. The
`mid-cycle-handoff` `message_kind` is reserved for cycle-claim
handoffs and **may not be used for coordinator role transitions** —
those use the two-moments shape below.

### Coordinator Handoff (Two Moments)

Coordinator role transitions have two distinct moments per
[PDR-064](../../../.agent/practice-core/decision-records/PDR-064-coordinator-handoff-two-moments.md);
conflating them creates a coordinator-less window the team cannot
detect. Inside the authority window, from Moment 2 of acquiring the role to
Moment 1 of releasing it, what a coordinator holding the Director role
writes to the stream as it happens is
[PDR-075](../../../.agent/practice-core/decision-records/PDR-075-director-substrate-writing-discipline.md)'s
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

### Closeout consolidation discipline for failure-mode events

Per ADR-183 §"Skill amendments" closeout discipline, once the
failure-mode capture substrate is live (both ADR-183 tranches landed),
agents at session close read their OWN session's failure-mode
comms-events from `.agent/state/collaboration/comms/` and consolidate
them into field notes / `distilled.md` entries — rather than capturing
fresh at session close. The consolidation surface remains the
absorption destination for failure-mode substance; the comms stream
becomes the first capture vehicle during the session, and closeout
consolidation reads the session's already-captured events forward into
the doctrine pipeline (PDR-014 capture → distil → graduate → enforce).

## Failure Handling

If a team member cannot complete the shared start-right foundation, stop that
agent's assignment and route the blocker through comms. A solo seat follows
the shared grounding's "Apply and Report" instead and asks the user. If the controller and a
team member disagree about responsibility boundaries, open a focused sidebar or
decision thread rather than widening source ownership silently.
