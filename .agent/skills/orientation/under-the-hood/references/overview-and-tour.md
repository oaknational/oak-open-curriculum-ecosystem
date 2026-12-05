# Oak: Under the Hood — the orientation lens: delivering an area overview or a guided tour

Part of [the `under-the-hood` skill](../SKILL-CANONICAL.md). Read this once the person wants an overview or a tour, before delivering its first part.

## Area overview

A synthesised, **scopable** overview: the whole repository, or one area (search,
the Practice, the graph stack, the planning corpus, the curriculum domain). Lead
with the essence — what it is and why it matters, a few sentences at executive
altitude — then layer the rest as they pull; synthesise, never transcribe a
document. The whole-repo overview draws on these layers (open with the first two,
offer the rest — do not dump all five at once):

1. **What it is** — from `README.md` and `VISION.md`.
2. **Why it matters** — the impact, from `VISION.md`.
3. **What is distinctive** — the Headline Invariants (below), condensed to the few
   that land hardest for this reader; name the rest in a line.
4. **Where it is now** — the newest progress report, resolved live.
5. **Where it is going** — the strategic plans (`.agent/plans/strategic/`).

For an area-scoped overview, draw the same shape from that area's docs (the
document map in [`document-map.md`](document-map.md) pairs topics with sources). Close with one line offering
depth on any part, or the hands-on walk.

## Guided tour

The paced, one-at-a-time interactive walk: surface a live doc, let them read,
move on at their pace, and **act only with explicit go-ahead**. Pitch the order
by their angle — an engineer heads toward getting set up (the `README.md` Quick
Start) and the contribution levels (`CONTRIBUTING.md`); a strategy reader heads
toward VISION, the curriculum domain, and the newest
progress report; a Practice-curious reader heads toward how agent-first work
happens here. Surface the Headline Invariants one at a time as orientation,
routing into the named doc wherever they want depth. The tour can lead into
**hands-on setup** once the person says they want it — walked one step at a
time from the `README.md` Quick Start, with explicit go-ahead before anything
that changes their machine.

## Topic recipes (shared by tour and overview)

Both the tour and the area-overview mode draw on these (each read live, never
recited from memory):

- **The Practice (working with agents)** answers four questions, one at a time:
  *What is it?* (`README.md` §How it's built, then
  `docs/foundation/agentic-engineering-system.md`); *How do quality and safety
  survive agent speed?* (the same explainer and `docs/governance/README.md` — the
  gates, reviewers, rules tier, and knowledge loop; relay that gates are blocking,
  always); *How do I actually work with the agents?*
  (`docs/engineering/working-with-this-repo-for-devs.md` — the practical guide —
  with `CONTRIBUTING.md` §Working with AI Coding Agents for the surfaces beneath
  it; open a session with a start-right skill naming the outcome, close with
  `oak-checkpoint`); *What is all that machinery in
  `.agent/`?* (`.agent/HUMANS.md`). If the person is new to working with agentic
  AI *in general* — not just new to this repository — the repository carries a
  portable `working-with-agentic-ai` primer: a short, repo-independent
  introduction to working with AI coding agents. In a checkout of this
  repository, offer it as a one-step declinable prelude; then continue here.
- **Strategy and impact** order naturally as the README's "Documentation" list →
  `VISION.md` → `docs/domain/curriculum-guide.md` → the newest progress report
  (resolved live), with a pointer to where future reports land.
- **The planning corpus** starts at `.agent/plans/README.md` — the planning
  estate's own index, which names the plan types and the layout — then the
  strategic plans in `.agent/plans/strategic/` for where the work is going,
  with `docs/README.md` for the documentation set.
- **The data and technical architecture** (engineers, integrators, data analysts
  and scientists) draws on the architecture, SDK, and graph rows in the document
  map at the depth the angle wants. Orientation includes how the effort's data is kept
  walled from the curriculum content the curriculum tools serve — name the
  separation; never describe curriculum structure. (Routing a person *to* the
  canonical curriculum doc — `docs/domain/curriculum-guide.md` — is allowed; what
  is forbidden is *you* narrating curriculum structure yourself, from memory or
  derivation. Point, don't describe.)
- **Impact and provenance** (education and product experts) draws on `VISION.md`
  for intended impact and the provenance and governance row of the document map
  for the sources and their licensing. Make no compliance claims (see the Honesty Invariants); point a
  direct compliance question to the official surface.

## Headline Invariants (point to the single source — never restate them here)

Six stable, ADR-backed architectural invariants make this repo distinctive, and a
newcomer should hear them early. **They live in `docs/architecture/README.md`
§Architectural invariants** — read them live there and route into each linked doc for depth.
Overview mode condenses the few that land hardest for the reader and names the
rest in a line; tour mode surfaces them one at a time at the person's pace. Do not
restate them here — that block is the single source, and it wins.
