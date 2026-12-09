# Start right: the commitments made before the first edit

Part of [the `start-right` skill](../SKILL.md). Read this after the reading order and before the first edit, at every start.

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

## Per-Session Landing Commitment

State your landing target at session open. See
[PDR-026: Per-Session Landing Commitment](../../../../.agent/practice-core/decision-records/PDR-026-per-session-landing-commitment.md)
for the doctrine; the ritual is:

> Target: `<lane-id or artefact>` — `<specific outcome>`.

A landing is a specific invariant achieved in code — a rule enabled,
a test added, a file authored, a commit made, a deployment registered
— not a plan edit or a "lane opened."

If no landing is appropriate:

> No-landing session — reason: `<reason>`.

Bounded exceptions: deep-consolidation, Core-trinity refinement, and
root-cause investigation sessions. Any other no-landing session is
drift.

The deep-consolidation and Core-trinity shapes are owner-named, never
menu items: when offering landing options at session open, list only
lanes that land code or settle an architectural question. Describe
consolidation pressure as state ("field notes over threshold") or, when it
genuinely blocks forward motion, as a blocker — never as an alternative
lane. The owner names those sessions when they want them; root-cause
investigation is incident-driven rather than menu-driven.

## Session Title — `/rename` Suggestion

As soon as the session intent is clear and BEFORE any significant
implementation (no source edits, no scaffolding, no claim opening
beyond pure-reading work), suggest the user run:

> `/rename <session-name> - <intent>`

where `<session-name>` is your PDR-027 display name and `<intent>` is
the cycle, plan, or boundary you have committed to landing.

The suggestion is surfaced **once**, at the moment intent first clears:

- Solo sessions: typically after the Per-Session Landing Commitment
  above is declared.
- Team sessions: after rendezvous resolves and cycle / boundary
  assignment is settled. See
  [`team-bootstrap.md` First Moves §4](team-bootstrap.md)
  for the team-shaped invocation point.

Never surface `/rename` in closeout summaries — by then the title
either matches the work (no-op) or no longer matches because the work
shifted (in which case the rename is too late to inform the title's
audience). This section is the standing rule's doctrine home.

## Work Shape and Simple Plan

Before the first non-planning edit, leave a small observable plan
artefact whose size matches the work:

- **Trivial work**: the landing target or no-landing reason is enough.
- **Bounded non-trivial work**: record a simple plan in chat or the
  touched thread record naming goal, scope, validation, and lifecycle
  touch points.
- **Multi-session, architectural, Practice, cross-workspace, or high-risk
  work**: use a plan node in the plan estate (`.agent/plans/`, authored with the `plan`
  skill).

This is a work-shape declaration, not a repo plan file for every edit.
It operationalises PDR-026 without turning small fixes into plan theatre.

## Session Priority

Apply session priority ordering:

1. **Bugs first** — fix known defects before anything else
2. **Unfinished planned work second** — complete in-progress items
3. **New work last** — only start new items when the above are clear

Research holds a **protected floor** under this ordering (owner standing
guidance, 2026-07-25, "with some flex"): the full order is bugs >
features > speculative research, but practice/meta research — the
improve-how-we-improve loop — keeps a protected minimum share of
attention, because a pure strict ordering starves the meta-level
permanently (there is always another feature) and the estate's
compounding value comes precisely from that loop. The floor is
protection against starvation, never an escape from the ordering:
research never jumps the queue past a live bug or a committed feature —
it just never goes to zero. When every seat has been on bugs/features
for a sustained stretch, deliberately seat or timebox a research slice
rather than letting "one more feature" defer it forever. "Some flex"
means judgment on the boundaries, not suspension of the shape.

## Guiding Questions

Before diving in, pause and ask:

1. **Are we solving the right problem, at the right layer?**
2. **What value are we delivering, through what impact, for which users?**
3. **Could it be simpler without compromising quality?**
4. **What assumptions am I making? Are they valid?**
5. **What is the goal, and what is the full set of surfaces relevantly in scope for
   it — not just what I was pointed at?** Emit a proportionate `Goal · In · Out`
   artefact before approach, and again before declaring done, per
   [`scope-from-goal-before-approach`](../../../../.agent/rules/scope-from-goal-before-approach.md).

These questions are **not** session-open-only: re-ask them at every task/pointer
arrival and before declaring done, not just here.

For analysis-, planning-, or decision-heavy work, [`reason`](../../../../.agent/skills/cognition/reason/SKILL-CANONICAL.md)
structures the thinking outward (the pair to `metacognition`'s inward reflection), and the
[grammar of thinking](../../../../.agent/reference/grammar-of-thinking.md) is the yardstick for complex
rewrites and high-stakes planning.
