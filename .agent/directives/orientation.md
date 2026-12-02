---
fitness_line_target: 120
fitness_line_limit: 150
fitness_char_limit: 9000
fitness_line_length: 100
---

# Orientation

This directive carries the layering contract: where content lives in
the repo, in what authority order, and which layer owns which kind of
claim. It is a directive because it governs stance for every session —
it does not change with workstream drift.

See [`.agent/memory/README.md`](../memory/README.md) for the
three-mode memory taxonomy and
[`.agent/memory/operational/README.md`](../memory/operational/README.md)
for the operational-memory surfaces and authority order within them.

## Layers

| Layer | Purpose | Surfaces | Read trigger |
| --- | --- | --- | --- |
| **Doctrine** | Read-and-internalise; sets stance for every session | `.agent/directives/` (`AGENT.md` is the index, and the rest are read by trigger per its §Essential Links) | Session open — Ground First step 1 |
| **Portable Doctrine** | Cross-repo Practice doctrine; travels with Practice Core | `.agent/practice-core/` (trinity, PDRs, patterns) | Orientation + when Practice questions arise |
| **Active Memory** | Knowledge loop — capture, distil, graduate, enforce | `.agent/memory/active/` (field notes, distilled, patterns, archive) | Session open — Ground First step 3 |
| **Operational Memory** | Continuity / session-resume state | `.agent/memory/operational/` (repo-continuity, threads) | Session open — Ground First step 4 |
| **Executive Memory** | Stable organisational contracts and catalogues | `.agent/memory/executive/` (artefact inventory, reviewer catalogue, adapter matrix) | Ad-hoc lookup when taking an action the surface governs |
| **Plans** | Scope, sequencing, acceptance criteria | `.agent/plans/` (the plan-node estate, laid out as the README in that directory states; the pre-migration corpus is conserved in a dated directory beside it) | When picking up a lane |
| **Reference** | Curated library — owner-vetted evergreen read-to-learn material; promotion-gated ([PDR-032](../practice-core/decision-records/PDR-032-reference-tier-as-curated-library.md)) | `.agent/reference/` | When consulting promoted reference material |
| **Research** | Default exploratory-synthesis tier and holding bay for un-promoted material | `.agent/research/` (with optional transient `notes/` holding bay) | When investigating a topic, or when authoring fresh material that has not been (and may not be) promoted to reference |
| **Workflow** | Named rituals and canonical skills | `.agent/skills/`, `.agent/rules/`, `.agent/sub-agents/` | On invocation or trigger |
| **Platform Adapters** | Thin wrappers pointing back at canonical surfaces | `.cursor/`, `.claude/`, `.gemini/`, `.agents/`, `.codex/` | Platform-specific activation |
| **Operator-Local Profile** | Facts about the human operator that no tracked surface may carry — credential bindings by name, tone of voice, personal operating preferences — in three scopes: operator-wide (`index.md`), one repository (`repos/<scope-key>.md`) and one machine (`machines/<machine-key>.md`). Lowest authority; see below | `~/.practice/profile/` (home directory, shared by every Practice repository on the machine; may not exist; [PDR-141](../practice-core/decision-records/PDR-141-operator-profile-in-the-home-directory.md)) | Session open — grounding, via the shared start-right workflow |

## Authority Order (for same-scope conflicts)

When two surfaces make conflicting claims on the same field, the
higher-authority surface wins. This is a tiebreaker for same-scope
conflicts, not a gating rule across different-scope claims.

1. **Plans** (`.agent/plans/`) — scope, sequencing,
   acceptance criteria, validation.
2. **`memory/operational/repo-continuity.md`** — canonical continuity
   contract.
3. **`memory/operational/threads/<slug>.next-session.md`** — thread-level
   identity + next-session landing + lane state (PDR-027).

Doctrine (directives, ADRs, PDRs) sits above these for *governance*
claims — a plan that contradicts an ADR must yield, unless the plan
explicitly amends the ADR in the same commit.

### The Operator-Local Profile Tier

The operator-local tier sits **below every tracked surface** in this order. It
is invisible to every other machine and to CI, so it can never be the
authority for anything a second reader must see.

**A local binding or preference cannot override tracked governance.** Where the
profile conflicts with a directive, ADR, PDR, rule, or an active plan, the
tracked surface wins and the profile's clause is stale by construction. The
only thing that displaces tracked governance is a **current owner direction**
per [Owner Precedence](#owner-precedence) — the owner speaking now, not a local
note recording something the owner once said. A stale profile clause is cured
by correcting or graduating it, never by acting on it.

The tier is authoritative on exactly one thing: the machine-local **binding**
that a tracked surface deliberately declines to name, because naming it would
be false on another machine (`principles.md` §Any User, Any Machine). Where a
tracked rule owns the portable mapping and points here for the binding
— the profile supplies
the binding and nothing else.

A missing profile is the expected condition, not a defect: readers proceed on
tracked defaults and say nothing. The tier lives in the home directory,
`~/.practice/profile/`, shared by every Practice repository on the machine
(PDR-141, 2026-09-14); the full contract, including what must never be stored
there, is
[PDR-141](../practice-core/decision-records/PDR-141-operator-profile-in-the-home-directory.md)
and the Core schema it names.

## Routing Rule

New content belongs at the most durable layer that fits its
read-trigger and lifecycle:

- If it governs behaviour on **every session** → directive.
- If it carries **cross-repo portable** doctrine → Practice Core.
- If it captures **learning in progress** or **stabilised rules** →
  active memory.
- If it tracks **what's live right now** for session resume →
  operational memory.
- If it is a **stable contract or catalogue** that is looked up when
  performing a specific action → executive memory.
- If it governs **scope, sequencing, or acceptance** for a specific
  piece of work → plan.
- If it is **fresh exploratory or synthesis material** (not yet
  owner-vetted as evergreen reference) → research.
- If it is **owner-vetted evergreen library material** read to learn
  about a matter → reference (after promotion gate per
  [PDR-032](../practice-core/decision-records/PDR-032-reference-tier-as-curated-library.md)).
- If it is a **named ritual or command** → skills / commands /
  rules.
- If it is a **machine-local operator binding or preference** — which
  credential identity, this operator's tone of voice, personal operating
  preferences → the operator-local profile, never a tracked surface. If it
  matters to a second person or to CI, it is doctrine and belongs above.

Content that fits multiple layers lives at the most durable layer and
is referenced from shallower layers. Directives do not duplicate ADRs;
ADRs do not duplicate PDRs; plans do not duplicate principles;
executive memory does not duplicate ADRs.

## Owner Precedence

When the owner's stated direction conflicts with any surface —
including this directive — the owner wins. Non-goals and scope
decisions in plans that contradict recent owner direction are wrong
per the [owner-beats-plan
invariant](../memory/operational/repo-continuity.md#repo-wide-invariants--non-goals).
Any session executing against a plan with non-goals MUST re-read them
against recent owner direction before acting.
