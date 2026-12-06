# Start right: the coordination pressure and temporary responsibilities

Part of [the `start-right` skill](../SKILL.md). Read this when a team chooses or changes who does what.

## 2. Name The Coordination Pressure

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

## 3. Choose Temporary Responsibilities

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
[`liveness-heartbeat-cron` §Exemptions](../../../../.agent/rules/liveness-heartbeat-cron.md).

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
[`collaboration-is-value-contingent`](../../../../.agent/rules/collaboration-is-value-contingent.md).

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
[PDR-117](../../../../.agent/practice-core/decision-records/PDR-117-director-and-implementer-roles.md):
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
