# Start right: traceability, cadence and revising the route

Part of [the `start-right` skill](../SKILL.md). Read this once a team session is active, and whenever the work or the team's size changes.

## 4. Work With Traceability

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

## 5. Maintain The Team Cadence

Once a team session is active, every participating agent must check for new
messages of any type at least once every 120 seconds until they close out or
are explicitly released from the team route. Use a tighter cadence when the
owner or controller sets one. At n=2 this sweep is dropped (PDR-082 §What drops
at n=2: owner-chat is the cadence), and the progress report below takes the
state-line form during a long turn.

Where an event-driven monitor covers a surface (per
[`use-monitor-for-event-driven-wake`](../../../../.agent/rules/use-monitor-for-event-driven-wake.md)),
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
ArcAngel tail. The two watchers are paired, always (`team-bootstrap.md` First Moves move 1).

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

## 6. Revise The Route As The Work Changes

Roles can dissolve when their pressure disappears. A scout can become an
implementer only after a new route, claim, and evidence expectation are posted.
A marshal role should end when the shared scarcity it owns is clear.

Apply the dissolution test to your OWN seat, at every team-size change — not
only to roles you would dissolve in others. "Performing the role more
quietly" is still preserving overhead the team shape no longer needs; a
coordinator seat at n=2 owner-visible is default-absent (per
[PDR-082](../../../../.agent/practice-core/decision-records/PDR-082-n2-collaboration-mode.md)'s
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
