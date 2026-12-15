# History of the Evolution of the Practice

A living record of how the Practice emerged, grew, and became a
self-propagating system. This document covers the pre-Practice origins,
the formation period, and the ongoing evolution. Updated as the Practice
evolves.

**Sources**: Git history of `oak-open-curriculum-ecosystem` (OOCE),
Practice Core CHANGELOG, and `provenance.yml`.

---

## Era 1: OOCE Foundation — From CLAUDE.md to Structured Agent Support (Jul-Oct 2025)

### The First Day (2025-07-28)

Oak Open Curriculum Ecosystem was born on 28 July 2025. Within hours of
the initial commit, agent infrastructure appeared:

- **97fbecd7** (13:24): `.agent/directives-and-memory/AGENT.md` (86
  lines) — the first AGENT.md. Also created `CLAUDE.md`, `GEMINI.md`,
  `.windsurf/rules/`, and the `.agent/` directory tree. From the very
  first day, this was an agent-first codebase.
- **6bf380b1** (14:14): `GO.md` — the first metacognitive framework.
  A reflection prompt for agents to pause and think. This would later
  become the `jc-go` command.
- **4e9d9878** (14:43): `.agent/prompts/` — prompt infrastructure.
  Historical records "for education" — the earliest expression of the
  idea that agent work should be recorded and learned from.

### The Building Period (Jul 2025 - Feb 2026)

OOCE grew into a production SDK ecosystem: curriculum SDK, MCP servers,
semantic search. The `.agent/` directory accumulated plans, reference
material, and session prompts. But there was no formal governance system.
Agent guidance lived in AGENT.md and evolved informally. ADRs accumulated
(eventually reaching 150+), each recording architectural decisions.

Key milestones:

- **2025-08-02**: v1.0.0 — MCP server live.
- **2025-08-03**: "biological architecture with mathematical foundation"
  — an early experiment in structured system design. The language was
  different, but the impulse was the same: make the architecture explicit
  and self-reinforcing.
- **2025-10 onward**: Semantic search, Elasticsearch integration,
  operator tooling. The codebase grew complex enough that informal agent
  guidance was insufficient.

---

## Era 2: The Practice Emerges — Plasmid Exchange and the Core (Feb-Mar 2026)

### Origin (2026-02-26)

The Practice Core was created simultaneously in two repos on the same
day:

- a Practice instance — a short-lived proof-of-concept. Small,
  disposable, and therefore safe to experiment with.
- `oak-open-curriculum-ecosystem` — the production codebase.

The initial package: 5 files. Three blueprints (the "plasmid trinity"):
`practice.md` (philosophy and architecture), `practice-lineage.md`
(propagation and evolution), `practice-bootstrap.md` (installation
templates). Plus `README.md` (human entry) and `index.md` (agent entry).

The name "plasmid exchange" came from bacterial conjugation — horizontal
gene transfer between organisms. The Practice was designed from the start
to travel between repos and evolve through use, not through central
decree.

### First Round-Trip (2026-03-05 to 2026-03-09)

The Practice's first real test: a round-trip through a Practice instance
completely different from the production SDK ecosystem.

The round-trip proved the Practice could adapt:

- It added value traceability to the planning model.
- It introduced the Codex reviewer-sub-agent pattern.
- It added the CHANGELOG as the 6th Core file.
- The Practice returned to OOCE enriched, not diluted.

### Formal Governance: Rules, Principles, and Specialists (2026-03-06 to 2026-03-07)

In OOCE, a critical structural transition happened in two days:

- **2026-03-06**: The first specialist reviewer agent (`mcp-reviewer`)
  was created. Domain-specific knowledge encoded in a structured template
  with platform adapters for Claude Code and Cursor.
- **2026-03-07**: The three-layer architecture was codified. The rename
  from `rules.md` to `principles.md` (ADR-127) established the hierarchy:
  Principles (foundational) > Rules (individual canonical) > Platform
  Adapters (thin wrappers). This was the moment the Practice gained
  structural self-awareness.
- **2026-03-07**: Always-on governance rules were pushed to
  `.claude/rules/` — closing the gap where Claude Code couldn't see
  `.agent/rules/`. The insight: platform-specific wrappers are
  infrastructure, not optional.

### Second Integration: castr (2026-03-09)

An IR-based schema transformation library — a mature codebase with its
own established norms. The Practice had to integrate without overwriting
local doctrine. This proved the "survey local norms before hydrating"
principle and confirmed that `principles.md` was the right name for the
foundational document.

### Third Round-Trip: two Practice instances (2026-03-17 to 2026-03-23)

The most productive exchange period. Two Practice instances in different
ecosystems — Python and Pine Script, not TypeScript. The Practice had to
prove it was truly ecosystem-agnostic.

**The first** (2026-03-17):

- Built the three-layer sub-agent composition model (components >
  templates > wrappers).
- Created the canonical plan lifecycle (active/current/future/archive).
- Assessed itself at Practice Maturity Level 3 (Self-Correcting).
- Wrote back 4 documents to the source ecosystem.

**The second** (2026-03-19 to 2026-03-23):

- 8 evolution rounds in a single day (2026-03-23).
- Promoted "strict and complete, everywhere, all the time" as explicit
  doctrine.
- Extracted provenance into `provenance.yml` — the 7th Core file.
- Introduced fitness key renames and three-dimension fitness constraints.
- Created the prompts-to-skills migration.
- Introduced Learned Principles tiering (axioms vs active).

This round-trip was the Practice's adolescence — rapid structural change,
each iteration driven by real implementation needs.

---

## Era 3: Maturation — Transmission Safety and Self-Verification (Apr 2026)

### Continuity and Specialist Scaling (2026-04-02)

- Three new ADR-129 specialist reviewer triplets (accessibility,
  design-system, react-component) — the roster reached 17 specialists.
- The continuity practice was formalised: `session-handoff` for
  lightweight continuity, `consolidate-docs` for deep convergence.
- The surprise pipeline was codified: capture > distil > graduate >
  enforce.

### Transmissibility (2026-04-03)

An incoming Practice Context from a Practice instance exposed concrete
hydration failure modes: hook activation without canonical source,
continuity workflows pointing at absent surfaces, memory layer claimed
before installation. The response was the 8th Core file:

- **`practice-verification.md`**: Split from `practice-bootstrap.md` to
  give verification proper weight. Contains the minimum operational
  estate, claimed/installed/activated audit, and fresh-checkout acceptance
  criteria.
- **UUID provenance migration**: Sequential integer IDs in
  `provenance.yml` were replaced with UUID v4 to eliminate implied
  hierarchy and merge-conflict risk during exchange.

### Concept Exchange (2026-04-05)

Three foundational principles were promoted during the Practice Core
evolution session:

1. **Concepts are the unit of exchange.** The Practice learns, teaches,
   compares, and evolves at the concept level — not the file or name
   level.
2. **Substance before fitness.** Concepts must be written at the weight
   they deserve first; fitness limits are a post-writing editorial
   concern.
3. **Self-containment requires concept export.** Travelling content
   carries the substance itself, not pointers to where a host repo
   documents it.

---

## The Practice Core File Count Over Time

| Files | Date | Trigger |
|-------|------|---------|
| 5 | 2026-02-26 | Origin: trinity + two entry points |
| 6 | 2026-03-06 | a Practice instance: CHANGELOG for exchange provenance |
| 7 | 2026-03-23 | a Practice instance: provenance.yml extracted from frontmatter |
| 8 | 2026-04-03 | oak: practice-verification.md split from bootstrap |

## The Pre-Practice Lineage

The Practice did not appear from nothing. Its intellectual ancestors:

- **OOCE AGENT.md** (2025-07-28): The first day of OOCE included
  agent infrastructure. The Practice inherited the idea that agent
  guidance is infrastructure, not documentation.
- **OOCE GO.md** (2025-07-28): The metacognitive reflection prompt.
  Later became `jc-go`, now a Practice command.
- **OOCE ADR system** (2025-08 onward): 150+ architectural decision
  records. The Practice's emphasis on recording decisions and their
  rationale comes from this tradition.

---

## Where We Are Now (2026-04-05)

The Practice is a self-propagating system of 8 Core files, travelling
between 7+ repos, with a learning loop (capture > distil > graduate >
enforce), 17+ specialist reviewers in OOCE, and cross-repo exchange via
plasmid semantics. It is ecosystem-agnostic (TypeScript, Python, Pine
Script), platform-portable (Claude Code, Cursor, Codex, Gemini CLI),
and self-verifying (practice-verification.md, fitness validators,
portability checks).

This document will continue to be updated as the Practice evolves.
