---
title: Parallax reference
skill: structured-inquiry
version: "0.1.0"
status: evaluation-ready
empirical_validation: not-yet-validated
last_updated: "2026-08-02"
licensing: host-repository-governs
---

# Parallax reference

Parallax is a portable agent skill for disciplined inquiry, experimental design, synthesis, decision-making, assurance, and recursive learning. It supports investigation, science, software engineering, and digital product development without reducing those domains to a single method or standard of warrant.

This directory is the skill's reference corpus. The canonical definition is `.agent/skills/cognition/structured-inquiry/SKILL-CANONICAL.md`: an orchestrator and eight stages, each stage defined in `references/stages/` and entered on its own by a request for that stage. The canonical definition is deliberately non-discoverable to vendor scanners, and the embedding repository generates a discoverable adapter from it. This corpus explains the theory, protocol, topology, and governance the stages share. It is not itself a skill and is not automatically loaded into an agent's context.

## Status

- **Version:** 0.1.0
- **Maturity:** evaluation-ready operational draft; not yet empirically validated
- **Canonical surface:** `.agent` only
- **Vendor adapter:** deliberately excluded; the embedding repository generates it
- **Persistence:** supplied by the embedding Practice, never by private skill state
- **Authority:** normative prose and machine-readable graph manifests together; conflicts must be resolved explicitly, not silently
- **Licensing:** this bundle grants no separate licence; the host repository's licence and notices govern it

## Stage catalogue

| Entry | Primary entry condition | Principal result |
|---|---|---|
| The orchestrator | A consequential, uncertain, multiply framed, or cross-scale inquiry needs admission, routing, and orchestration | Inquiry Charter, bounded run plan, and coordinated inquiry |
| The `frame` stage | Constructs, boundaries, scales, stakeholders, question types, or decompositions may be wrong or incomplete | Frame Set, Scale Map, and alternative decompositions |
| The `design-inquiry` stage | An empirical, causal, formal, interpretive, normative, design, or mixed question needs an evidence strategy | Inquiry Design and Evidence Plan |
| The `design-experiment` stage | An intervention can be deliberately varied and its consequences observed | Experimental Design, estimand, power/precision analysis, and analysis plan |
| The `product-experiment` stage | A digital product or service intervention needs an online, quasi-, staged, or controlled evaluation | Product Experiment Protocol, telemetry contract, guardrails, and decision rule |
| The `synthesise` stage | Multiple evidence bodies, methods, frames, or scales need reconciliation without forced collapse | Conflict/Dependence/Defeater Ledger and Epistemic Profile |
| The `decide` stage | Available knowledge must be translated into an action under uncertainty and values | Decision Record, reversibility plan, monitoring, and World-Return Contract |
| The `audit` stage | Existing inquiry, experiment, synthesis, or decision needs independent adversarial assurance | Audit Report, blocking findings, and reopen/escalate recommendations |
| The `learn` stage | Outcomes, repeated inquiries, or evaluation evidence are available for method or routing improvement | Learning Signal or governed Improvement Proposal for the Practice |

The catalogue is flat. Runtime relationships are richer: guarded activation, alternatives, overlays, parallel composition, inhibition, audit, escalation, reopening, and policy updates.

## Reading map

| Need | Read |
|---|---|
| Safely merge and integrate the skill | [installation.md](installation.md) |
| Release history and validation state | [CHANGELOG.md](CHANGELOG.md) |
| Philosophical and methodological foundation | [framework.md](framework.md) |
| Provenance of inherited and conversation-derived concepts | [concept-provenance.md](concept-provenance.md) |
| Packaging, control planes, and stage topology | [architecture.md](architecture.md) |
| When and how agents enter the skill and its stages | [invocation-and-entry-points.md](invocation-and-entry-points.md) |
| Meaning of the different graph projections | [graph-semantics.md](graph-semantics.md) |
| Same-scale, cross-scale, and basis pluralism | [multi-scale-model.md](multi-scale-model.md) |
| Stackable investigation, science, software, and product profiles | [domain-profiles.md](domain-profiles.md) |
| Shared artifacts, states, identity, and provenance | [artifact-protocol.md](artifact-protocol.md) |
| General and product experimental-design boundary | [experimental-design-boundaries.md](experimental-design-boundaries.md) |
| Host memory, critique, learning, and governed change | [practice-memory-and-learning.md](practice-memory-and-learning.md) |
| Evaluation portfolio and release gates | [evaluation-and-governance.md](evaluation-and-governance.md) |
| Lessons about designing agent skills | [skill-design-meta-learning.md](skill-design-meta-learning.md) |
| Theory-to-operation coverage | [traceability-matrix.md](traceability-matrix.md) |
| Terms | [glossary.md](glossary.md) |
| Primary sources | [references.md](references.md) |

Machine-readable graph definitions are in [`graphs/`](graphs/). Cross-stage integration evaluations are in `.agent/skills/cognition/structured-inquiry/evaluations/`; the skill's behaviour and trigger cases are in `evals/`. Authored evaluations are executable specifications, not evidence that the skill has passed them.

## The skill at a glance

```mermaid
flowchart TB
    U[User, host agent, artifact, or outcome]
    P[orchestrator<br/>admit · budget · route]
    F[frame]
    Q[design-inquiry]
    X[design-experiment]
    PX[product-experiment]
    EX[External domain and execution capabilities]
    S[synthesise]
    D[decide]
    A[audit]
    L[learn]
    W[(Practice memory and governance)]

    U --> P
    U -. direct entry .-> F
    U -. direct entry .-> Q
    U -. direct entry .-> X
    U -. direct entry .-> PX
    U -. assurance entry .-> A
    U -. outcome entry .-> L
    P --> F
    F --> Q
    Q --> X
    X --> PX
    Q --> EX
    X --> EX
    PX --> EX
    EX --> S
    S --> D
    A -. audits every boundary .-> F
    A -.-> Q
    A -.-> X
    A -.-> PX
    A -.-> S
    A -.-> D
    D -->|World-Return Contract| U
    U -->|observed outcomes| L
    L -->|learning signal / proposal| W
    W -->|approved versioned change| P
```

The arrows above are a readable projection, not a fixed pipeline. Direct entry, parallelism, iteration, reopening, refusal, and reduced-depth operation are all first-class.

## Normative language

`MUST`, `MUST NOT`, `SHOULD`, `SHOULD NOT`, and `MAY` indicate the skill's requirements, recommendations, discouraged behaviour, and options. Parallax records justified exceptions rather than pretending a universal procedure fits every inquiry.
