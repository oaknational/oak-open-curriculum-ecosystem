---
name: oak-ticket-management
description: "Author and curate the ticket graph: one story per ticket, explicit relationships, milestone homes, the curation sweep. Use when minting, deferring or sequencing a ticket, wiring blockers, or when the graph is hard to read. Not for plans (plan)."
---

<!-- Generated from `.agent/skills/planning/ticket-management/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Ticket Management

> **Operating procedure.** A session reaches this skill by instruction, not by choosing it
> from the listing. See `.agent/skills/references/operating-procedure-skills.md`.

## Applicability

Author and curate the ticket graph deliberately — scoping, relationships, milestone homes, and the standing curation sweep. Use when minting any ticket, deferring or sequencing work, wiring blockedBy chains, placing milestone homes, or when the graph has grown dense enough that only its authors can navigate it. The graph is authored, not endured.

Owner ruling (2026-07-27, verbatim): *"we need better scoping and better relationships between
tickets, that is a thing we do, not a thing that happens to us."* The ticket graph is an authored
artefact with the same care standard as code: scoped stories, explicit edges, named homes, and a
curation practice that keeps it navigable by someone who did not write it.

## Scoping — at mint time

- **One story per ticket.** The test is the same as small-PRs: a reviewer (or picker-upper) can
  hold the whole story at once. A ticket needing "and" twice in its title is usually two tickets.
- **Pointers, never specs** (`future-work-items-are-pointers`): carry the finding, its evidence
  home (PR thread, report, comment id), the cure SHAPE, and the decision moments — never
  co-designed implementation detail that will be stale at pickup.
- **Provenance and evidence ride the ticket**: who found it, where the first-hand evidence lives,
  and any owner words verbatim. A ticket whose evidence lives only in a chat transcript is
  unpickable.
- **Blocking posture is explicit** when a dated gate exists — the worked form: a
  "BLOCKS / DOES NOT BLOCK <gate>" header line in the description (instance: the Wednesday
  submission record on MCP-201..213).
- Team and project hygiene per `linear-mcp-team-and-project-hygiene`; milestone homes are
  PROPOSE-AND-AGREE with the owner, in prose — never set unilaterally, never dangled.
  Three owner rulings from one milestone-reshape sitting (2026-07-26): "Milestones are not
  mine only, they require my agreement, you can suggest changes" — the guard bans unilateral
  changes, not proposals, and a proposal complements every ticket number with prose ("I
  don't know what MCP-121 is about … you need to complement ticket numbers with actual
  prose"); "we never leave work dangling, never" — moving work out of a window is legitimate
  only when it lands in a named milestone with a date and carriers, so "later" is a place,
  never a state; and control surfaces (allowlists, gates) are living capabilities, never
  freezes ("we want that ability to turn things on and off, not feature freeze, this isn't a
  CAB") — audit milestone names and descriptions for freeze vocabulary.

Milestones are simple and completable, and reflect changes visible outside the team; a theme
is a label, never a milestone (owner: "milestones should be simple and completable, and they
should reflect externally visible changes", and of themes, "we have labels for that").

## The repo holds the knowledge; the ticket holds the work

Owner ruling, 2026-07-31, verbatim substance: *"all long-term important
information from both runs is recorded in the repo, not just in tickets; the MCP
Linear project should only contain information relevant to the imminent
submissions; general work and knowledge stays in the repo."*

The split is by **lifetime and audience**, not by convenience:

- **Repo** — anything whose value outlives the ticket: doctrine, rationale,
  mechanisms, worked instances, evidence a successor needs. Its homes are the
  ordinary ones (ADR / PDR / rule / pattern / governance doc / thread record).
- **Ticket** — the work item: scope, sequencing, blocking posture, and pointers
  into the repo homes above.

Two consequences that bite in practice. A **delivery-scoped project** (a
submission, a release) carries only what is relevant to that delivery; general
engineering knowledge that happens to be discovered inside it is re-homed to the
repo and the ticket keeps a pointer — a ticket is not a filing cabinet, and a
project scoped to a deadline is not an archive. And the ticket tracker is an
**external system**, so anything load-bearing that lives only there is outside
every repo continuity, review, and consolidation surface: if it matters after the
ticket closes, it is not recorded until it is in the repo.

This composes with § Scoping's *pointers, never specs* — same discipline, one
layer out: the ticket points at the evidence, and the evidence lives where it will
still be found.

## Relationships — edges are authored, not implied

- **Sequencing lives in blockedBy edges, not in description prose.** Deferred work is legitimate
  ONLY as an explicit chain (owner ruling 2026-07-26: deferrals need "explicit tickets and
  explicit sequencing for pick up"; worked instance: MCP-152 → MCP-214 (build) → MCP-215 (serve)).
  "Later" without an edge and a carrier is ignoring, not sequencing (`no-stopgaps`).
- **Every edge answers a question a picker-upper would ask**: what must be true before this
  starts (blockedBy), what waits on this (blocks), what shares its evidence base (relatedTo).
  Edges that merely cluster topics are noise — remove them.
- **A finding routed by the review-triage rule** (`pr-lifecycle` §Phase 4 state 3) mints its
  ticket at the moment of routing, with the thread reference in the ticket and the ticket
  reference in the closed thread — the pair is the audit trail.

Work that spans two projects carries a linked ticket in each (owner, 2026-07-29): the edge is
authored in both, so neither project's board hides the other half.

## Curation — the standing sweep

The graph decays without tending: blockers discharge silently, scopes drift, deferred chains
lose their carriers. Curation is a periodic, deliberate pass — Director-owned unless routed:

1. **Discharged blockers**: tickets whose blockedBy resolved — unblock explicitly and route or
   backlog deliberately.
2. **Stale scopes**: tickets whose described world has moved (superseded rulings, landed cures) —
   re-true the description or close with the superseding pointer; a ticket steering a future
   reader wrong is worse than no ticket (`no-moving-targets-in-permanent-docs` applies in spirit).
3. **Orphan edges and dangling deferred work**: chains whose carrier evaporated get re-carried or
   surfaced to the owner; dense subgraphs only their author can navigate get a one-paragraph map
   comment on the root ticket.
4. **Duplicates**: same finding from different reviewers converges on one ticket with the second
   source cited (worked instance: MCP-199 absorbing a duplicate finding without a new ticket).

A ticket a retired seat left In Progress is re-labelled at the next seat's spin-up, by the seat
that takes the work. It is not churned in between: a status changed with nobody working the
ticket is a false signal.

## Linear Platform Behaviours (operational facts, recorded 2026-07-31)

- **PR-merge automation auto-closes multi-slice tickets at EVERY slice
  merge**, even with slices outstanding — manually reopen at each landing
  until the final one, or the programme ticket silently reads Done at
  slice 1 of N.
- **The Linear MCP connector refuses ticket writes whose payload carries
  internal planning detail and repo paths** (it treats a general Linear
  permission as insufficiently specific) — keep ticket bodies
  plain-language and pointer-shaped (which the plain-language discipline
  wants anyway), and carry internals in repo surfaces the ticket points at.

## Definition-of-Done Ceremony (owner discipline, MCP-356)

A ticket's Definition of Done changes only by PROPOSAL COMMENT followed by
owner ratification — never by direct edit. A DoD is the owner's acceptance
contract; editing it in place moves the goalposts invisibly. Propose the
change as a comment naming old text, new text, and reason; the owner's
ratifying reply licenses the edit.

## Routing Boundaries

- Owner decisions discovered during ticket work (milestone homes, blocking-posture confirmations,
  scope collisions with owner words) surface as cards at their action moment — the graph records
  the decision, it never makes it.
- This skill governs the GRAPH; the work inside a ticket is governed by its own lane's doctrine.
