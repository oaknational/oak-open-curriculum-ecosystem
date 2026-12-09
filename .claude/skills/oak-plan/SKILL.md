---
name: oak-plan
description: "Author a plan node in the plan estate: strategic, delivery or runbook, born as a sketch and valid against the plan-node schema. Use when work needs sequencing before it starts, or a plan needs revising. Not for usefulness (user-value)."
---

<!-- Generated from `.agent/skills/planning/plan/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Plan

## Applicability

Author a plan node in the ratified plan-node estate.

Create a plan node aligned with the foundation documents, the planning
discipline in
[PDR-018](../../../.agent/practice-core/decision-records/PDR-018-planning-discipline.md),
and the plan-node estate (built first in OCE; one contract in both estates).
The machine-enforced contract is the
[plan-node schema](../../../.agent/plans/plan-node-schema.md); the estate validator
runs at the push hook and in CI.

## Where the rest is

Read the file for the point you are at, in full, before acting.

| Read | When |
| --- | --- |
| [`references/design-gate.md`](../../../.agent/skills/planning/plan/references/design-gate.md) | Before putting a question or options to the owner (Before Writing, step 1). Also before rewriting a plan stack that has drifted from the implementation |
| [`references/frontmatter.md`](../../../.agent/skills/planning/plan/references/frontmatter.md) | When filling the node's frontmatter, or listing a node's delivery plans. Also when the plan awaits a decision from the owner |
| [`references/data-pages-rulings.md`](../../../.agent/skills/planning/plan/references/data-pages-rulings.md) | When the deliverable is data; when the plan amends a permanent page or a criterion names one; when an owner ruling or a boundary move lands on a node already authored |
| [`references/vendor-shape.md`](../../../.agent/skills/planning/plan/references/vendor-shape.md) | Before committing a plan that integrates with a vendor. Also when an ADR names commands or argv shapes, and when a third signal fires against the solution's shape |
| [`references/ledger-runbook.md`](../../../.agent/skills/planning/plan/references/ledger-runbook.md) | When the plan's input is "apply all of X". Also when a runbook step changes a live setting, when a procedure touches shared state, and when executing a plan written earlier |
| [`references/readiness.md`](../../../.agent/skills/planning/plan/references/readiness.md) | Before presenting a plan for ratification: reviewers, the stamp, and each criterion read against the directives. Also before stating or revising an estimate, when two outputs must be the same bytes, and when a ruling widens a ratified scope |
| [`references/completion.md`](../../../.agent/skills/planning/plan/references/completion.md) | Before claiming a plan complete, and before archiving, superseding or closing one; when a family of plans tests a boundary |

## Before Writing

When use value, needs, capabilities, journeys or delivery boundaries still
need defining, define them with a use-value pass (the `user-value` skill,
where the estate carries it) before treating those inputs as settled. That
pass owns their structure and traceability; this skill owns implementation
planning. Use it for local engineering contracts when their consumer,
usefulness or wider contribution is unresolved.

A contract a step depends on is no different: hand the question to the skill
that owns it, never plan around it or invent it. "What must this thing do,
preserve or permit?", "can these individually defined things work
together?" and "does this evidence justify this use of this
specification?" all go to
[`specification`](../../../.agent/skills/specification/SKILL-CANONICAL.md), which answers
each in its own mode: write, connect or assess.
Invoke the owning skill before scheduling the steps that depend on its
answer. The return is a named obligation or gap, never a certificate for
the dependent steps; it gates only those steps, and settled steps proceed.
Authority stays where it is: a dispute over who owns a contract is
preserved for the authority that holds it, never decided by the plan.
Settled work takes no compulsory value or specification pass; reopen a
definition only at a consequential gap.

1. **Design gate**: Has the design intent been explored and confirmed
   with the project owner? If the scope is ambiguous or the approach
   has multiple valid paths, run `metacognition` first to explore
   intent, constraints, and trade-offs before committing to a plan
   structure. Do not skip this step for non-trivial work.

   When "plan X" spans **altitudes** — the downstream product/strategy
   vs synthesising our own plan estate; future strategy vs immediate
   executable work — surface the altitude fork (or state the
   lighter/immediate verdict) BEFORE drafting; never default to the
   heavier altitude, and never bake an open decision in as a
   load-bearing thesis. A reviewer can validate a plan's facts but
   cannot catch a wrong altitude — the frame is the owner's to set.

   **Frame the problem, not the solution.** Before choosing a structure,
   state the problem as gap + who it harms + mechanism (your causal
   hypothesis) + constraints + what success looks like. A statement that
   already names a solution ("we need X") has skipped the framing. For
   complex plans, rewrites, or high-stakes work, read the
   [grammar of thinking](../../../.agent/reference/grammar-of-thinking.md) as the
   yardstick, and use [`reason`](../../../.agent/skills/cognition/reason/SKILL-CANONICAL.md) to structure
   the framing before committing to plan shape.

2. Read the directives:
   - `.agent/directives/principles.md`
   - `.agent/directives/testing-strategy.md`
   - `.agent/directives/validation-strategy.md`

3. Read the estate contract and templates:
   - `.agent/plans/plan-node-schema.md` (the contract)
   - `.agent/plans/templates/README.md` (one template per node type)
   - `.agent/plans/impact-areas.md` (the closed registry)

4. Resolve discoverable unknowns before asking the owner. Search the
   repo, relevant plans, ADRs/PDRs, vendor docs or CLIs, and existing
   code first. Ask specific questions only for owner-only decisions or
   genuinely undiscoverable intent. Do not guess scope, intent, or
   acceptance criteria.

## Choose the Node Type First

Three node types, typed by directory — a plan's type never changes and
its file never moves while live:

| Node type | Purpose | Lives in |
|-----------|---------|----------|
| `strategic` | The outcome and the bet — long-lived, few | `.agent/plans/strategic/` |
| `delivery` | One bounded lane of routed work, authored by its implementer at pickup | `.agent/plans/delivery/` |
| `runbook` | A repeatable operational procedure | `.agent/plans/runbooks/` |

Milestones are **not** a plan type: they are named observable states of
the product, held in Linear with tickets mapped. Delivery state is a
Linear projection, never a repo field, and more generally the state of
any instance of the code (a deployment, a dashboard, a console) is the
external system's own record, never the corpus's; a plan records the
desired external outcome and its `owner-held` proof (plan-node schema,
amendment 2026-09-08) — the sorting test: if it moves
when the schedule moves, it lives in Linear; if it only moves when the
product moves, it lives in the repo.

A delivery node is one step of a lane, never the lane: a node reframed as
"the lane's design step" authors the per-step nodes rather than absorbing
them (2026-09-02).

Copy the skeleton from the matching template in
[`.agent/plans/templates/README.md`](../../../.agent/plans/templates/README.md),
fill it, delete the guidance text.

## Born-Sketch Ratification

Every plan is born `status: sketch` — however green its checks — and
**governs no work** until it carries a complete owner ratification stamp
(`ratified_by` + `ratified_date` + `ratified_where`, the last a
traceable pointer to where the owner's word lives). The `status` enum
(`sketch | ratified | superseded | archived`) carries ratification state
only; `superseded` requires a named `superseded_by` successor. Executed
is not ratified. An owner gate that spans many items is presented as ONE
numbered list taking one word, with declines by item number (PR #959's
"Ratify all thirteen", 2026-09-03, on the estate's earlier one-word
precedent over an enumerated scope). A sketch delivery node's own stamp
gates nothing when the ratified strategic node names the target and
delegates the authoring to the implementer at pickup; writing a wait on that
stamp rebuilds a gate on the owner that the ruling forbids (2026-10-02 and
2026-10-03).

## Body Requirements

Every non-trivial plan MUST define:

1. **Goal** — the user-impact outcome sought.
2. **User groups and value** — the groups who will experience or consume
   the outcome (end users — including deliberately proxy ones with an
   honest claim boundary, stakeholders and audiences, developers and
   agents, operators), and for each group the value provided, stated in
   experience terms. Pure innovation is often not meeting a pre-existing
   need, so proving a pre-existing need in advance is not required where
   the work's purpose is to reveal possibility: declared offered or
   hypothesised value (possibility, comprehension, inspiration) with an
   honest claim boundary satisfies this requirement (owner ruling,
   2026-08-31; worked instance: the semantic-search-showcase plan, whose
   first sketch met every then-current requirement while missing its
   users). Falsifier: if this section fills with interchangeable
   boilerplate rather than decision-bearing content, the requirement has
   become ceremony and must be reshaped, not deleted silently.
3. **Mechanism** — why the named means produce that outcome.
4. **Acceptance criteria, each with a proof** — outcome-measuring, not
   activity-measuring, and each proof typed (`repo-safe` for
   test/CI-provable, citing the instrument; `owner-held` for a state
   the repository cannot attest — an external console, dashboard or
   service — naming who verifies it, the owner or a seat reading that
   system at the owner's word, and where the dated observation is
   recorded; the schema's definition governs).
5. **Out of scope** — what the plan explicitly will not do (YAGNI).
6. **Todos** — sliced at pickup by the implementer, each slice a
   single-story PR within its round budget
   ([PDR-132](../../../.agent/practice-core/decision-records/PDR-132-changeset-health-round-budgets-bind-at-authoring-time.md):
   round budgets bind at authoring time; slicing at plan time is free,
   slicing at the first over-budget review round is the measured
   expensive path). Two budgets, distinct and neither restated here: PDR-132's
   round budget, which a slice must be stateable within, and PDR-140's
   settlement-push budget, which the pull request's description declares at
   PR-open and the review cost gate reads and enforces at the push, where the
   estate carries that gate (OCE's `agent-tools review-cost`, 2026-09-12).
   The plan's estimate is coarse by
   design — a slice that would need more than the declared default is a slice
   to split, not a larger number. Slicing at pickup CONSUMES the plan's disposition
   ledger
   ([PDR-140](../../../.agent/practice-core/decision-records/PDR-140-review-response-pricing.md)):
   the canonical ledger surface is a `## Review dispositions` section
   in the plan file itself — one dated row per routed finding, naming
   the source PR, the finding in one line, and the routing rationale —
   with the plan's linked ticket as the carrier only when the ticket
   exists and the disposition says so. At pickup the implementer
   enumerates that section (and the named ticket, when cited), reading
   and dispositioning every row before implementation begins; an
   absent section means an empty ledger, never an unchecked one.

Plans are public-repository artefacts: **mechanism only**. Anything
internal — dates, vendor detail, organisational specifics — rides the
linked Linear ticket, never the plan body.

A plan that a FRESH session must implement is a self-contained repo
artefact, never a chat artefact (owner ruling 2026-09-01, verbatim: "it
must be copied to the repo, so a fresh session can implement it, that
means it needs to be self contained and not rely on hidden context"):
mechanism, exact files, tests, any registry ceremony, sequence and proofs
in the node; dates, versions and deployment URLs on the ticket; the
seat-facing state (branch, worktree, uncommitted edits) on the thread
record — three homes, no hidden context.

## Authoring Disciplines (unchanged by estate structure)

### Pre-Author Scope-Vocabulary Check

Before saving any forward-looking framing in a plan body (`Cycle N`,
`Phase N`, `Round N`, `Wave N`, `Next session`, `Follow-on`), ask: *am I
authoring vocabulary that implies scope or commitments the owner did not
authorise?* A series that exists in no owner direction or ratified
artefact is invented obligation — future readers treat "Cycle 2" as
ratified scope and plan accordingly. Strip it and use neutral language
naming only what is authorised; where a future commitment IS authorised,
cite the authorising source inline. The check runs at compose time —
especially under coordination rush — never left to review time.

### Schedule It, Sequence It — No Imaginary Flows

Plans commit to concrete scheduled sequence positions, never conditional
triggers ("when X ships", "tripwire fires on Z"). Conditional-trigger
soup creates the illusion of activation flow while quietly stalling;
work happens on definite ordering, not imagined event chains. Where
genuine schedule uncertainty exists, name it as a real owner decision
needing resolution now, and put it to the owner as a question. Automatic firing conditions for maintenance/meta items
whose timing no owner should own, and `depends_on` ordering (which IS
the definite-sequence shape), remain legitimate. A step that needs an
obligation not yet returned from a specification handoff is sequenced
after the return; when that handoff's work is carried by a plan node of
its own, the dependency is a `blocking` `depends_on` edge on it.

### Search By The Object Before Claiming New Ground

Before a node says nothing covers its ground, list the plan directory and read the names, and
search the plans and the decision records for the node's central noun, not for the words the
author would have used for the idea. Ratified nodes and accepted records on the same subject
are read before the design starts.

## First Question

Before every decision in the plan: **could it be simpler
without compromising quality or value or functionality?**
