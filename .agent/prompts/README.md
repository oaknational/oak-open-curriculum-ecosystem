# Prompts

Handover prompts are **stateful session entry points**. Use them when a task
needs carried-forward execution context, domain-specific sequencing, or a
plan-tied playbook. Use commands and skills for generic workflows; use prompts
when the session needs a focused operational brief.

**General session orientation** is no longer prompt-hosted. What was
`session-continuation.prompt.md` has been dissolved (2026-04-20): its
doctrine moved to
[PDR-026 (Per-Session Landing Commitment)](../practice-core/decision-records/PDR-026-per-session-landing-commitment.md)
and
[`orientation.md`](../directives/orientation.md) (layering contract);
its ritual moved to
[the shared start-right grounding](../skills/references/start-right.md)
(session open) and
[`session-handoff`](../skills/checkpoint/references/session-handoff.md) (session close).
Live state lives in
[`.agent/memory/operational/`](../memory/operational/). Remaining
prompts below are domain-specific handover briefs for focused work.

## Active Prompt Index

| Prompt | Type | Purpose | Primary plan/reference |
|---|---|---|---|
| [agentic-engineering/comms-corpus-research-session.prompt.md](agentic-engineering/comms-corpus-research-session.prompt.md) | handover | **Comms-corpus research session entry point** (owner-prioritised 2026-06-12): blind-pass reading order, three research lenses (failures / what worked / steerable emergent behaviour), solo entry ritual, not-rushed conduct contract | [comms-corpus-research-and-rotation-strategy.plan.md](../plans-backlog-2026-07/agent-tooling/active/comms-corpus-research-and-rotation-strategy.plan.md) |
| [agentic-engineering/team-session-opener.prompt.md](agentic-engineering/team-session-opener.prompt.md) | template | **Generalised team-session opener** — instantiate per team (`<team>-<date>.prompt.md`): entry ritual with single-identity check and PDR-063 pickup contract, per-seat worktrees + coordination-home convention, branching strategy, seat briefs, cadence, Director-serialised merges. Generalised 2026-06-12 from the graph-implementation-team opener (first worked instance) | Instances below; convention source [start-right-team](../skills/start-right-team/SKILL-CANONICAL.md) |
| [agentic-engineering/naming-and-snagging-team-2026-06-11.prompt.md](agentic-engineering/naming-and-snagging-team-2026-06-11.prompt.md) | handover | Instance of the template for the 2026-06-11/12 handover team (naming + snagging successor seats under one Director); arc completed 2026-06-12 — retained as the template's first instantiation record | [oak-prod-mcp-snagging-2026-06-11.plan.md](../plans-backlog-2026-07/sdk-and-mcp-enhancements/current/oak-prod-mcp-snagging-2026-06-11.plan.md) |
| [connecting-oak-resources/graph-implementation-team.prompt.md](connecting-oak-resources/graph-implementation-team.prompt.md) | handover | Team session opener for the graph-tools implementation phase: Director (Fable 5) + Opus implementers in per-session git worktrees, coordination-home convention, seat briefs, merge choreography. Structure generalised into the team-session-opener template above | [graph-tools-value-redesign.plan.md](../plans-backlog-2026-07/connecting-oak-resources/knowledge-graph-integration/current/graph-tools-value-redesign.plan.md) |
| [agentic-engineering/idea-to-merge-process-design.prompt.md](agentic-engineering/idea-to-merge-process-design.prompt.md) | handover | **Design the Attendant Workflow**: the owner's user story and specification of a new, reusable workflow with three fixed owner checkpoints and a fully automated middle on Practice norms, defined as the `attendant` skill and its `attendant-*` sub-skills; what we currently believe the work should produce, pre-exploration; concepts already explored | [idea-to-merge-process-design-notes-2026-11-07.md](../research/agentic-engineering/idea-to-merge-process-design-notes-2026-11-07.md) |
| [agentic-engineering/attendant-mechanism-step.prompt.md](agentic-engineering/attendant-mechanism-step.prompt.md) | opener | **The Attendant lane's mechanism step**: the statement that opens the session which designs and tests the stepping-back mechanism, after the research the owner ratified on 2026-11-12; names what to read, the two files that seat must not open, and where the session stops | [attendant-research-findings.md](../research/agentic-engineering/attendant-research-findings.md) |
| [agentic-engineering/governance-planes-research-and-reporting.prompt.md](agentic-engineering/governance-planes-research-and-reporting.prompt.md) | handover | Session-entry prompt for turning the governance-planes seed note into deeper research, sharper local analysis, and promoted reporting | [governance-planes-and-supervision/README.md](../research/agentic-engineering/governance-planes-and-supervision/README.md), [governance-concepts-and-agentic-mechanism-integration.plan.md](../plans-backlog-2026-07/agentic-engineering-enhancements/current/governance-concepts-and-agentic-mechanism-integration.plan.md), [governance-concepts-and-integration-report.md](../reports/agentic-engineering/deep-dive-syntheses/governance-concepts-and-integration-report.md) |
| ./archive/gt-review.md (`./archive/gt-review.md`) | handover | Ground-truth evaluation session prompt for exhaustive review against both MCP tools and bulk data | ground-truth-review-checklist.md (`../plans-old-archive/semantic-search/archive/completed/ground-truth-review-checklist.md`), [ground-truth-session-template.md](../plans-backlog-2026-07/semantic-search/templates/ground-truth-session-template.md) |
| semantic-search/semantic-search.prompt.md (`semantic-search/semantic-search.prompt.md`) | handover | Primary semantic-search session entry point — dormant, all plans archived | [active/README.md](../plans-backlog-2026-07/semantic-search/active/README.md) |
| semantic-search/approaches-to-knowledge.prompt.md (`semantic-search/approaches-to-knowledge.prompt.md`) | handover | Research prompt exploring MCP, hybrid search, knowledge graphs, and atomic concepts as a unified quality system | Research-phase exploration; no single canonical execution plan |
| [architecture-and-infrastructure/sentry-otel-foundation.prompt.md](architecture-and-infrastructure/sentry-otel-foundation.prompt.md) | handover | Sentry + OTel observability foundation session entry point | [sentry-otel-integration.execution.plan.md](../plans-backlog-2026-07/architecture-and-infrastructure/active/sentry-otel-integration.execution.plan.md) |
| [strategy-and-plan-estate/strategy-and-vision-refinement.prompt.md](strategy-and-plan-estate/strategy-and-vision-refinement.prompt.md) | handover | **Strategy & vision refinement session**: refactor the strategy corpus to README-index + detail files, settle the deferred decisions (diagnosis + granularity first), per-stream substance + editorial-voice pass, and re-review the vision per its tripwires (flag major upstream needs, never suppress). Supersedes `define-strategy-content.prompt.md` | [vision-strategy-and-plan-estate.plan.md](../plans-backlog-2026-07/product-development-governance/vision-strategy-and-plan-estate.plan.md) |

A complementary execution cadence, no longer a loaded skill: the
[`go` skill](../skills-under-assessment/go/SKILL-CANONICAL.md) and its
[shared GO workflow](../skills-under-assessment/go/shared/go.md).

## Generalising the team opener as a template

The
[graph-implementation-team opener](connecting-oak-resources/graph-implementation-team.prompt.md)
is the worked model for future team-session openers (owner-directed 2026-06-11). The portable
elements any derived opener must carry:

- **Topology**: one Director (coordination home = the primary checkout on a long-lived
  `docs/<team>-<date>` branch; sole writer of `.agent/state` + `.agent/memory`) + implementers
  in per-seat git worktrees shipping pure-diff PRs off `origin/main`.
- **Branching strategy**: the opener's §Branching strategy section verbatim — three branch
  classes (feature / coordination home / home⇇main merges), forward-only merges into the home
  on the two named triggers, main-authoritative conflict resolution for source and generated
  files, drift baselines against `origin/main`.
- **Entry ritual**: per-seat start-right skill, PDR-027 identity registration on the owning
  thread, seat-brief reading, handoff-record reading for seat continuations.
- **Choreography**: PDR-063 mid-cycle handoffs, PDR-064 two-moments coordinator transfers,
  two-condition rotation triggers, Director-serialised merges with both evidence loops.
- **Per-team content** (rewritten each time): plan authority, seat briefs and owned surfaces,
  sequencing gates, known costs.

## Retained Completed Prompts

These prompts are no longer the active entry point, but remain as durable
handover records for specific completed remediations.

| Prompt | Status | Purpose | Primary plan/reference |
|---|---|---|---|
| codegen-error-response-adaptation.prompt.md (`codegen-error-response-adaptation.prompt.md`) | complete | Investigation and phased TDD execution brief for codegen error-response adaptation | codegen-schema-error-response-adaptation.plan.md (`../plans-old-archive/semantic-search/archive/completed/codegen-schema-error-response-adaptation.plan.md`) |
| ./archive/codegen-error-response-implementation.prompt.md (`./archive/codegen-error-response-implementation.prompt.md`) | complete | Implementation-session companion for the same codegen remediation, with explicit bug order and verification steps | codegen-schema-error-response-adaptation.plan.md (`../plans-old-archive/semantic-search/archive/completed/codegen-schema-error-response-adaptation.plan.md`) |
| ./semantic-search/archive/pr-67-snagging-triage.prompt.md (`./semantic-search/archive/pr-67-snagging-triage.prompt.md`) | completed | Item-by-item PR snagging and triage workflow for semantic-search PR `#67` | short-term-pr-snagging.plan.md (`../plans-old-archive/semantic-search/archive/completed/short-term-pr-snagging.plan.md`) |

## Archives

Historical prompts that are no longer active live in:

- [`archive/`](archive/)
- [`semantic-search/archive/`](semantic-search/archive/)
