# ADR-165: Agent Work Practice Phenotype Boundary

**Status**: Accepted
**Date**: 2026-04-28
**Related**:
[PDR-035](../../../.agent/practice-core/decision-records/PDR-035-agent-work-capabilities-belong-to-the-practice.md)
— portable Practice authority for agent-work capabilities;
[ADR-119](119-agentic-engineering-practice.md) — Practice naming and
boundary;
[ADR-124](124-practice-propagation-model.md) — Practice propagation
model;
[ADR-125](125-agent-artefact-portability.md) — canonical content and
platform adapters;
[ADR-150](150-continuity-surfaces-session-handoff-and-surprise-pipeline.md)
— continuity surfaces and knowledge loop;
[ADR-154](154-separate-framework-from-consumer.md) — framework/consumer
separation and specificity gradient.

## Context

This repository hosts both product/application architecture and a
Practice-bearing agentic engineering system. The agent-work system has
several local surfaces: `.agent/` canonical content and state,
platform adapters, operational memory, implementation plans, and the
TypeScript `agent-tools` workspace.

Some of those surfaces are highly repo- or stack-specific. Without an
explicit phenotype boundary, implementation detail can be mistaken for
conceptual ownership. That would make agent collaboration, coordination,
work management, direction, lifecycle, claims, identity, handoff, review
routing, and adjacent mechanisms look like repo-local doctrine even when
they are Practice-owned capabilities.

## Decision

This repo treats PDR-035 as the portable authority for agent-work
capabilities. This ADR records only this repository's phenotype:
where those Practice capabilities appear locally and how local
implementation surfaces relate to the portable memotype.

| Local surface                                                                 | Classification                                                                  |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `.agent/practice-core/`                                                       | Portable Practice Core and PDR memotype.                                        |
| `.agent/directives/`, `.agent/rules/`, `.agent/skills/`, `.agent/sub-agents/` | Hydrated canonical Practice content for this repo.                              |
| `.agent/state/collaboration/`                                                 | Local operational state instance for Practice collaboration protocols.          |
| `.agent/memory/operational/` and `.agent/memory/executive/`                   | Local continuity, routing, and evidence surfaces.                               |
| `agent-tools/`                                                                | Optional TypeScript implementation of Practice-operational tooling.             |
| `.claude/`, `.agents/`, `.codex/`                                             | Platform adapters, activation metadata, hooks, and local project configuration. |
| `.agent/plans/`                                                               | Execution tracking and plan state, not permanent doctrine.                      |

When an agent-work behaviour changes, route the change by substance:

1. Portable concept, vocabulary, lifecycle, or governance goes to a
   PDR, Practice Core section, canonical rule, skill, expert template, or
   portable pattern.
2. Repo-specific implementation, state layout, command wiring, or
   stack choice goes to this repo's ADRs, READMEs, state docs, or
   implementation plans.
3. Plans and live state may preserve evidence while work is underway,
   but they must not remain the only home for settled doctrine.

Current versioned collaboration state is an implementation choice, not a
permanent portability requirement. As the number of regular contributors grows,
the expected host boundary is: durable memory remains versioned under
`.agent/memory/`, while truth-of-now collaboration state under `.agent/state/`
may move to a local-only or external state instance. That move must preserve
PDR-050's surface-contract obligations and must keep durable evidence flowing
back into versioned memory through consolidation.

Codex session identity plumbing is a worked example of this boundary. The
Practice owns the identity, thread-registration, audit, claim, and shared-state
semantics through PDR-027, PDR-029, PDR-035, and canonical rules. This repo's
phenotype implements them through `agent-tools`, `.agent/state/collaboration/`,
`.agent/memory/operational/threads/`, and a thin `.codex/hooks/` adapter.

## Consequences

- `agent-tools` remains an optional TypeScript implementation surface,
  not the source of Practice doctrine.
- Platform hooks may improve session ergonomics, but they do not become the
  source of truth for Practice identity or coordination semantics.
- Collaboration-state JSON and markdown files are local operational
  instances of Practice-owned coordination concepts.
- Future non-TypeScript or non-Oak repos can implement equivalent
  Practice behaviours without inheriting this repo's implementation.
- ADRs in this repo may document phenotype choices, but portable
  agent-work authority belongs in PDRs and Practice Core surfaces.
- Consolidation passes should correct any plan, README, or state file
  that treats stack-specific implementation as ownership of the
  agent-work concept.
- This repo adopts [PDR-112](../../../.agent/practice-core/decision-records/PDR-112-teaching-surface-family-across-a-portability-seam.md)
  (the teaching-surface family) as phenotype: a portable, host-free agentic-AI
  literacy primer (a skill body) alongside repo-bound orientation lenses.
  Placement is recorded in [ADR-125](125-agent-artefact-portability.md); the
  portable pattern is PDR-112.
