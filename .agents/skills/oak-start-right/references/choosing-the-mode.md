# Start right: solo or team: choosing the mode

Part of [the `start-right` skill](../SKILL.md). Read this at step 4 of the reading order, with `claims-and-identity.md` and before recording a claim, at every start.

## Mode Selection

This skill is mode-aware. Read the entry below that matches your role, and the references it
names; the rest remains background.

- **solo**: no team is expected and no other live seat is observable. This
  is the ordinary case and the default session entry. A team is expected
  when the owner or the opener names a team, a peer or a role for this
  session, or live coordination has already assigned one; an expected team
  is never solo, however quiet the registry. A team shape or a role in a
  continuation record is a hint about an earlier session and not an
  expectation (`regrounding.md` §Continuation Pointer Contract, item 4). The seat is solo
  only while all three reads of the claims registry and the comms stream
  show no other live seat:
  1. at grounding (the core's §Non-Negotiable Foundation, step 3);
  2. again immediately before it records its claim;
  3. again straight after recording it, because seats opened at the same
     moment cannot see each other at grounding and the claim is what makes
     a seat visible.

  A read that shows another live seat ends solo mode at once: the seat
  runs the First Moves of `team-bootstrap.md` from the top, team-start report and wait included,
  before any source edit. It keeps the claim it already holds and widens
  or narrows that one at move 7; it never opens a second claim for the
  same work. A solo seat:
  - runs the core's §"Non-Negotiable Foundation" in full;
  - records its claim and makes the rename suggestion;
  - arms no comms watcher and no heartbeat, posts no team-start report,
    waits for no peer, elects no gate-runner and makes no closing
    broadcast about a watcher or heartbeat it never armed
    ([`comms-all-channels-watcher`](../../../../.agent/rules/comms-all-channels-watcher.md)
    is a team-session rule, and
    [`watcher-stops-after-three-quiet-periods`](../../../../.agent/rules/watcher-stops-after-three-quiet-periods.md)
    says a solo seat does not arm the watcher);
  - runs the gates on an inherited dirty tree itself, as `inherited-tree.md`
    §Running the gates says;
  - is its own closeout owner and closes with `checkpoint`;
  - takes a blocker to the user, there being no one on comms;
  - re-reads the registry and the stream at each natural boundary, and
    when a peer appears runs the team mode that fits, First Moves
    included.
- **team-closeout-owner**: the agent named to own the full session
  handoff. Run every team reference (`team-bootstrap.md`, `inherited-tree.md`, `team-responsibilities.md`, `team-cadence.md`, `handoffs.md`, `closeout.md`) end-to-end including `closeout.md`'s natural-boundary closeout AND the consolidator role inside `team-responsibilities.md` §3.
- **team-member-non-closeout-owner**: participating agent not owning the
  closeout. Run the core's §"Non-Negotiable Foundation" and `team-bootstrap.md` §"First Moves" in full, participate in `team-responsibilities.md` §3 temporary-responsibility coordination, and close out per `closeout.md` "Team member closeout" (the boundary-scoped
  synthesis, not the full handoff workflow) while a named closeout owner is
  live to read it. With no such owner, close your own boundary with
  `checkpoint` (`closeout.md`, the table).
