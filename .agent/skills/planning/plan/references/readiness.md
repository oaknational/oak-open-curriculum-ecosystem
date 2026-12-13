# Plan: readiness, review, ratification and estimates

Part of [the `plan` skill](../SKILL-CANONICAL.md). Read this before presenting a plan for ratification: reviewers, the stamp, and each criterion read against the directives. Also before stating or revising an estimate, and when a ruling widens a ratified scope.

## A Criterion Is Checked Against The Directives At Authoring

Read each acceptance criterion against the directives it must satisfy before the node is
ratified. A criterion a directive forbids (a wall-clock ceiling in a gated test, for example)
is otherwise found at review, after the work.

## A Builder Builds A Ratified Plan, Never A Design

The owner, 2026-12-13, verbatim: "Building is not designing, designing happens first, then a
decision compete implementation plan with acceptance criteria and a definition of done, then
building work happens according to that plan, then review." A brief that leaves a design
choice to the builder ("choose how to build it") hands the builder the design. In that case
the builder made the choice under the estate's rules alone, and the owner's word then removed
the whole mechanism it had built. A choice of mechanism belongs in the design, and the plan names it before the brief goes out.
Where a delivery node is authored by its implementer at pickup, the mechanism is already
fixed in the ratified strategic node or design it serves; a delivery node that would choose
one goes back for ratification before the build. Prediction: no builder's mechanism is removed by the owner
after the build because the brief left it open; falsifier: one such removal on a plan written
after this section.

## Readiness and Review

Before presenting a plan for ratification, invoke required reviewers by
substance: `assumptions-expert` for plan-readiness/proportionality,
docs/onboarding reviewers for significant Practice or documentation
changes, and technical specialists where the work shape requires them.
State in the plan where the
[`plan-body-first-principles-check`](../../../../rules/plan-body-first-principles-check.md)
shape, landing-path, and vendor-literal clauses fire.

Ratification itself is the owner's act: present the sketch, receive the
word, land the stamp with `ratified_where` pointing at it.

A ruling that widens a ratified scope is re-costed before work continues:
restate the cost in measured agent-hours (the arc's own seat-hours so far
are the yardstick), put the bound to the owner with the widened scope, and
record the owner's decision with that bound (owner's card, 2026-09-16: the
transplant closure took sixteen ruling rounds and eight closure items with
no restated cost, about sixty agent-hours against an opening estimate of
one). A landing rate measured under ceremony (review rounds on wording, hold
lines, heartbeat pauses, a records commit per event) is not the rate of the
work: separate the two before an estimate is stated, and size a tested
module copied with its tests in minutes, not as fresh code (an estimate of
eight to ten seat-days against the owner's bound of two hours, 2026-10-02).

The owner's time guide is a yardstick, never a deadline; the remaining time is
re-estimated at every boundary and written on the node, and an estimate past
twice the guide is a stop to reshape, never a re-size, because the cause is
shape, not speed. The owner, 2026-10-02, verbatim: "Slow and steady is better
than fast and wrong every time. The two hour goal is a yarstick not a deadline,
quality matters far more than speed, esimate remaining time as you go, and if
it looks like it is going to hit four hours there may be an issue, apply all
appropriate planning and cognitive skills"; and 2026-10-03: "Now you are
telling me that we need all of today and ten straight hours tomorrow. And I am
telling you, that means we are doing it wrong ... question your framing and
assumptions." The pull requests a plan implies are its cost, counted before
work starts. An estimate is summed from the artefact's own closures (files,
hunks, gate runs), never from feel. A change is sized after its consumers are
counted: the files that declare, import or cite the thing changed are part of
the change. An estimate of reading work is made after a search for the known
kinds of thing to find, never before. When two outputs must be the same bytes,
one producer and `cmp`, never two authors; a report is sunk at authoring and
findings on it are rows for one closing revision; a DRIFTING Cricket changes
the next hour or is answered in writing.
