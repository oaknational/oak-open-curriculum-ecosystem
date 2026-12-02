---
provenance: provenance.yml
fitness_line_target: 500
fitness_line_limit: 625
fitness_char_limit: 35000
fitness_line_length: 100
---

# The Practice

The Practice is the self-reinforcing system of principles, structures, agents,
and tooling that governs how work happens in a Practice-bearing repository: one
system of engineering practice, in five layers, that governs how work is
planned, decided, implemented, reviewed, delivered and learned from in every
repository that carries it (the definition the owner ratified on 2026-10-04,
recorded in PDR-143 §Decision). The general layer is tooling-agnostic policy
and strict universal contracts; the family layer binds them to one tooling
ecosystem, implemented per family only where a universal approach is not
efficient or appropriate; the contextual layer binds them to one host; the
accumulated layer is what an instance accrues and learns from, created empty
elsewhere and never transmitted; the loop is how the accumulated becomes
general, family or contextual, and how one instance's learning reaches
another. An instance is all five layers in one repository; the Practice itself
is the general layer, its family bindings and the loop. It
is a philosophy and commitment before it is an implementation. Its
specification aspect is a portability tool: it lets processes, flows,
contracts, approaches, structures, and vocabularies travel without binding them
to one host. It creates the conditions for safe, high-quality human-AI
collaboration. The Practice is what produces the host repo's deliverables —
but it is not the deliverables themselves. Practice-bearing repos ship on two
output surfaces: product surface, and Practice-substrate surface. Product
surface is the host deliverable; Practice substrate is durable learning that
improves future work conditions. Both are real throughput, and neither should
be mistaken for the other. The Practice is deliberately plain text and
vendor-portable: agents from major platforms can collaborate, continually learn
and adapt, and preserve institutional and operational knowledge where future
work can inspect it.

**See also**: For the Practice Core files and their roles, see [index.md](index.md). For navigable
links to the host repo's directives, ADRs, and tools,
see practice-index.md — the bridge between the portable Core and the
host repo.

## Three Aspects of the General Layer

The general layer of the five-layer definition above has three aspects, each
building on the one below: philosophy (why it works), structure (what it
consists of) and tooling (how it is used). The first two are general-layer
content wherever the Practice is instantiated; the tooling aspect is where the
family layer (one ecosystem's adapters and scripts) and the contextual layer
(a host's entry points and platform set) bind to the general layer. These
aspects were once called the Practice's three layers; the layers are the five
of PDR-143 §Decision, and the three below are aspects of the first.

```mermaid
graph TB
    subgraph Philosophy ["Philosophy — why it works"]
        FQ["First Question<br/><i>Could it be simpler?</i>"]
        MC[Metacognition]
        EX[Experience Records]
        KF[Knowledge Loop]
    end

    subgraph Structure ["Structure — what it consists of"]
        DIR[Directives]
        PLANS[Plans & Templates]
        ADR[ADRs]
        SA[Sub-agents]
        QG[Quality Gates]
        MEM[Institutional Memory]
        STATE[Collaboration State]
    end

    subgraph Tooling ["Tooling — how it is used"]
        CANON["Canonical content<br/>.agent/skills · .agent/sub-agents"]
        ADAPT["Platform adapters<br/>.cursor · .claude · .gemini · .agents · .codex"]
        ENTRY["Entry points<br/>AGENT.md · CLAUDE.md · AGENTS.md · GEMINI.md · skills.md"]
    end

    Philosophy --> Structure --> Tooling
```

### Philosophy

The principles and learning mechanisms. The First Question ("could it be
simpler?"), metacognition (`.agent/directives/metacognition.md`), experience
records (`.agent/experience/`), and the knowledge loop. **Architectural
enforcement** is a core philosophical commitment: preferring physical
constraints (lint rules, boundary tooling) over human vigilance. **Strict and
complete, everywhere, all the time** is the operational expression of that
commitment: prefer fully enforced truth in the correct layer over permissive,
partial, or hand-wavy systems.

**Concepts are the unit of exchange.** The Practice learns, teaches, compares,
and evolves at the concept level — not the file level, not the name level.
Every major Practice mechanism is an expression of this principle. The
knowledge loop extracts concepts from instances: the field notes capture what
happened, distillation extracts the reusable understanding, graduation places
it where everyone benefits. Metacognition extracts concepts from thoughts: the
recursive layers produce insights that are themselves concepts about the work.
The three-part bar (validated, recurring, stable) filters instances from
concepts. Practice exchange compares concepts across repos: two repos may
implement the same idea under different names, and concept-level comparison
reveals equivalences that file-level diffing misses. Travelling content must
carry the concept itself — what it is, how it works, why it matters — not a
pointer to where a host repo documents it.

**Learning before fitness.** When writing concepts to their correct homes,
always write at the weight the concept deserves first. Capture, distil, and
graduate the signal fully even when the destination file is near, at, or over
a fitness limit. Deal with fitness limits afterward — through compression,
splitting, graduation, or owner-approved limit changes. Artificially
constraining a concept during writing to stay within a count underweights
vital understanding. Fitness is a post-writing health signal, never a reason
to suppress learning.

The discipline has two valid responses to a write that pushes a shared-state
knowledge surface past target/limit: write the insight in full and flag the
file for attention, OR thoughtful holistic promotion of mature concepts to
permanent homes (ADR / PDR / governance doc / principles / rule / README /
TSDoc) via the graduation scan. The forbidden responses are naive cutting,
compression, summarisation, splitting-for-budget, skipping the write, or
drafting a "concise version" alongside the full version. Compressed capture
is lossy capture; capture is sacred. (See PDR-026 amendment 2026-04-29.)

The strict-and-complete posture has an operational form at the signal-surface
level: tool error is a question, not a problem to bypass (see PDR-018
amendment 2026-04-29).

This layer defines _why_ the Practice works.

### Specification as Tool

The Practice can specify a process completely while remaining implementation
agnostic. A portable specification names the invariant, lifecycle, contract,
responsibility split, vocabulary, and validation expectation; each host then
binds that specification to its own files, commands, tools, and runtime. This
pattern is useful beyond state and memory. Other agentic engineering processes
and support systems can receive the same treatment when their substance is
Practice-level and their implementation details are host-level.

### Structure

The organisational patterns. Directives (`.agent/directives/`), plans
(`.agent/plans/`), ADRs, sub-agent prompt architecture, quality gates,
institutional memory (`.agent/memory/`), and collaboration state
(`.agent/state/`). **Agent files are first-class infrastructure** — these
directives, rules, skills, sub-agent prompts, and memory/continuity surfaces
are executable agent code in markdown, not informal notes, and carry the same
DRY, SOLID, and production-code rigour as any other source; drift, duplication,
and dead references degrade behaviour exactly as they would in compiled code.
**Cross-agent standardisation**
(AGENTS.md, Agent Skills, MCP, A2A) is an evolving implementation direction to
keep the Practice portable and platform-agnostic. This layer defines _what_ the
Practice consists of.

### Tooling

Platform-specific implementations follow a canonical-first model:
substantive content lives in `.agent/`; thin adapters and tracked platform
config activate the canonical Practice for each supported runtime.
Entry-point files direct each platform to the canonical Practice — they are
deliberately host-specific: each names the exact vendor surface it funnels
(`CLAUDE.md`, `AGENTS.md`, `GEMINI.md`), so every agent, regardless of vendor
association, lands on the same portable, shared infrastructure (owner ruling,
2026-07-14). Rules and
hooks use the same split: canonical policy in `.agent/`, thin native
activation in platform config, and repo-local runtime where needed. Project
platform config is tracked infrastructure; local overrides are additive.
Keep exact supported mappings in a local surface matrix and validate
authorisation parity as well as wrapper presence. This layer defines _how_
the Practice is used in a specific environment.

## The Knowledge Loop

The knowledge loop is the Practice's central mechanism. It converts raw
experience into settled knowledge by extracting concepts from instances.
A specific mistake becomes a reusable pattern; a repeated correction
becomes a rule; a structural decision becomes an ADR. Each stage serves
a broader audience and demands a stricter bar — the progression from
capture to graduation is the progression from instance to concept.
PDR-014 defines the content roles in this loop: doctrine, recipe books,
troubleshooting, patterns, rules, command rubrics, scanners/gates,
decision records, and operational state.

The loop has three acts, each with one skill. **Field notes** are the
continuous record: an agent writes them unprompted as it works. A
**checkpoint** is the invoked capture: at a session's end the agent verifies
the work, records what the session leaves and scans for what only its
context holds; mid-session, a lighter form saves what the context holds
while the work goes on.
**Graduation** refines what the first two acts captured into mechanisms,
skills, rules, guidance, patterns and decision records, placing general
knowledge in the Practice and host-specific knowledge in the host. The first
two acts belong to every session; graduation runs when its triggers fire:
as a bounded pass at a session's close, or as a dedicated pass run until done.

Knowledge curation is not administrative overhead around that loop. It is the
Practice's autonomic learning function: the substrate prompts agents to capture,
distil, graduate, enforce, and repair the learning surfaces because those moves
make future work safer and cheaper. A session can therefore produce value by
shipping product surface, by shipping Practice-substrate surface, or by doing
both.

### The Cycle

```mermaid
graph LR
    W[Work] -->|"mistakes &<br/>discoveries"| C["Capture<br/><i>field notes · checkpoint</i>"]
    C -->|"~500 lines"| R["Refine<br/><i>distilled</i>"]
    R -->|"settled patterns"| G["Graduate<br/><i>permanent docs</i>"]
    R -->|"proven abstractions"| P[Code Patterns]
    G -->|"update"| E["Enforce<br/><i>rules & directives</i>"]
    E -->|"govern"| W
    P -->|"inform"| W
```

### Six Audiences

| Stage        | Artefact                                | Audience                                | Fitness governor                                                                                  |
| ------------ | --------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------- |
| **Capture**  | Field notes                                  | Current session                         | ~500 lines → distillation                                                                         |
| **Refine**   | Distilled learnings                     | Future agents                           | ~200 lines → extraction to permanent docs                                                         |
| **Graduate** | ADRs, governance docs, READMEs, TSDoc   | Everyone — humans and agents            | Per-file fitness frontmatter → split by responsibility                                            |
| **Enforce**  | Rules, directives, always-applied rules | All agents, automatically               | `fitness_line_target`/`fitness_line_limit` frontmatter on directives (three-zone fitness model)    |
| **Inform**   | Code patterns                           | Engineers facing a recognised situation  | Barrier: broadly applicable, proven, recurring, stable. Practice-relevant patterns may travel via the exchange pack |
| **Explore**  | Design-space explorations               | Future decision-makers (human + agent)   | Host-repo fitness on the explorations file; stable `active` / `informed-adr-<N>` / `informed-plan-<name>` / `superseded-by-<ref>` status lines |

Not everything in the field notes survives distillation, and not everything distilled graduates to
permanent documentation. Each transition raises the bar. Explorations sit **sideways** — they are
option-weighing design-space documents between observation and decision. An exploration may inform
an ADR, inform a plan, or remain `active` indefinitely pending a triggering event. They are
durable (unlike field notes) and structured (unlike chat), and their conclusions graduate to ADRs or
plans — the exploration file remains as the reasoning trail the decision cites. The
consolidation workflow drives graduation — it checks which distilled
entries have settled into permanent Practice artefacts and moves them to
their discoverable permanent home.

### Fitness Functions

Every stage has a governor that prevents unbounded growth. Without these, the knowledge loop
simply moves the accumulation problem downstream.

- **Field notes** → ~500 lines triggers distillation (via the consolidation workflow): extract
  high-signal patterns, archive the rest
- **Distilled** → target <200 lines; the primary reduction mechanism is extracting settled
  entries to permanent docs, not compression
- **Permanent docs** → each file declares four fitness fields (three-zone fitness
  model — host-side adoption recorded in the practice-index Concept ↔ ADR map):
  `fitness_line_target` (soft), `fitness_line_limit` (hard),
  `fitness_char_limit` (hard), `fitness_line_length` (hard, always 100). Each
  metric lands in one of four zones: `healthy` → `soft` → `hard` → `critical`,
  where `critical` is `hard limit × 1.5`. All zones are signals. `hard` and
  `critical` demand structural response and may block ordinary closure, but
  they must not block capture, distillation, graduation, or preservation of
  understanding. Fitness output must therefore remind agents to preserve
  substance first and route pressure structurally: home, graduate, split,
  refine real redundancy, review limits, or open a remediation lane. It must
  not invite reactive trimming of memory or Practice Core content
- **Practice Core** → the trinity files carry all four fields. See
  [practice-lineage.md §Fitness Functions](practice-lineage.md#fitness-functions).

### Feedback Properties

The knowledge loop is stabilised by interlocking feedback. Quality gates, review
agents (where installed), and the loop itself detect entropy and convert it into corrective
knowledge (negative feedback). Agents improve agents, the self-teaching property improves
documentation, and consolidation extracts common threads into simpler structures (positive
feedback). These operate at different timescales — gates within seconds, learning within
sessions, consolidation across sessions — but all keep the Practice aligned with reality.

### The Transmission Dimension

The knowledge loop is itself part of the Practice, and the Practice travels via
[plasmid exchange](#plasmid-exchange). The knowledge loop pattern is therefore self-replicating:
a receiving repo inherits not just current rules but the mechanism that produced them. Each
repo's loop runs locally, producing learnings shaped by local context. When the Practice
returns to its origin via the Practice Box, it may carry patterns that the origin's own loop
hadn't surfaced — different work, different mistakes, different discoveries.

### Content Tiers and the Placement Rule

Knowledge in a Practice-bearing repo sits at one of three tiers, ordered by
generality:

- **Instance tier** — one running checkout's ephemeral coordination state (comms
  events, claims, heartbeats, session channels). Local to a single clone, and
  untracked-by-design where a host adopts that boundary (PDR-094 Invariant 6).
  Its durable substance must be curated UP before the instance ends, or it is lost.
- **Repo tier** — knowledge shared by every clone of _this_ repo: host
  architectural decisions, repo-grounded pattern instances, plans, governance
  docs, READMEs, code and TSDoc. Specific to this repo's product and context; its
  adopter is the next contributor in this repo (PDR-019).
- **Practice tier** — `.agent/practice-core/` (PDRs, the trinity, lineage).
  General principles about how work is done. Portable: it _may_ be shared with
  sibling repos across the ecosystem via [plasmid exchange](#plasmid-exchange),
  and is by construction more generally applicable than repo knowledge; its
  adopter is the next Practice-bearing repo that hydrates the Core (PDR-019).

**The placement rule.** A general principle is recorded at the Practice tier; an
application of that principle, with its repo-specific detail, is recorded at the
repo tier — cross-linked, never flattened into one. This is why a portable
governance decision is a PDR while its concrete repo realisation is a host
decision record or a pattern instance (`related_pdr:`), and why one insight can
legitimately span tiers (PDR-007, PDR-019). Mis-tiering cuts both ways: a general
principle recorded only at the repo tier cannot propagate to sibling repos (the
Practice is starved); a repo-specific detail recorded at the Practice tier does
not travel (the Practice is polluted). Screen a graduation's generality first,
then choose the home.

### Artefact Locations

- **Field notes** — `.agent/memory/active/field-notes.md` — written continuously during every
  session
- **Distilled** — `.agent/memory/active/distilled.md` — curated rulebook, read at session start
- **Pattern instances (repo-local)** — `.agent/memory/active/patterns/` — specific,
  ecosystem-grounded instances of engineering patterns proven in the host repo
- **Practice Decision Records (portable)** — `.agent/practice-core/decision-records/`
  — portable governance decisions about the Practice itself, including
  universal patterns recorded as PDRs with `pdr_kind: pattern`; travel with the Core
- **Rules** — `.agent/directives/principles.md` (authoritative policies) + platform trigger
  adapters (e.g. `.cursor/rules/*.mdc`, `.claude/rules/*.md`)
- **Experience** — `.agent/experience/` — qualitative records of shifts in understanding
- **Explorations** — host exploration tier (see the practice-index bridge) — durable design-space
  documents; cited by ADRs and plans

The previous `practice-core/patterns/` and `practice-context/`
surfaces were retired 2026-04-29 (PDR-007 amendment). Universal
patterns now graduate as PDRs; engineering patterns live host-side
at `.agent/memory/active/patterns/`. Inbound exchange uses the
Practice Box at `.agent/practice-core/incoming/`; outbound routes by
shape per PDR-024.

## The Review System

Specialist sub-agents provide targeted review after non-trivial changes. The
canonical `invoke-code-experts` rule owns the roster, triage, timing, and
depth model. Larger rosters should use a gateway pattern: route by change
profile, state `focused` vs `deep`, and reintegrate delegated findings before
completion. The practice-index bridge should list installed roles or say the layer is
absent. Platform-specific reviewer activation belongs in the platform
adapter/config layer, not in workflow skills. UI-heavy repos may add a
browser-facing cluster rather than expecting one generic reviewer to cover
rendered output and framework structure.

Sub-agent prompts, when installed, follow a three-layer composition architecture: components,
templates, and wrappers.

## The Workflow

Work flows through a predictable sequence: commands and skills structure the
work, plans provide the execution detail, and quality gates validate the
output. Keep ordinary continuity and deep convergence separate: handoff keeps
resumptions cheap; consolidation owns graduation and Practice evolution.

```mermaid
graph LR
    CMD[Commands / Skills] --> STATE[Collaboration State]
    STATE --> PLAN[Plans]
    PLAN --> SUPP[Supporting Artefacts]
    PLAN --> WORK[Implementation]
    WORK --> QG[Quality Gates]
    QG --> REVIEW[Sub-agent Reviews]
    REVIEW --> CONSOL[Documentation Consolidation]
```

- **Skills** (`.agent/skills/`) — canonical skill definitions providing session workflows
  (start-right-team, start-right-thorough, go) and passive capabilities (field notes,
  patterns, etc.). Platform adapters in `.cursor/skills/`,
  `.agents/skills/`, etc. are thin wrappers pointing to the canonical skills
- **Continuity host** — one explicit surface must carry the live continuity
  contract. If any workflow references a continuity surface, that surface must
  exist on a fresh checkout — this is a verification target, not just a
  description. See
  [practice-bootstrap.md §Continuity Contract](practice-bootstrap.md#continuity-contract)
  for the full specification including contract fields, host options, and the
  handoff/consolidation split
- **Collaboration state** (`.agent/state/collaboration/`) — host-local
  operational state for Practice-owned agent-to-agent coordination concepts:
  shared communication log, active claims, advisory commit queue, closed claim
  history, decision threads, sidebars, joint decisions, and owner escalations.
  Start-right reads it before edits, a checkpoint closes the agent's own
  lifecycle entries, and consolidate-docs audits stale or unresolved state.
  Timestamps in collaboration state are UTC ISO 8601 with trailing `Z`;
  owner-local time is prose context only.
  The shared-state contract: claims surface coordination, never refuse
  entry. Shared-state knowledge surfaces (field notes, distilled, patterns,
  thread records, repo-continuity, comms log, conversations, escalations,
  claims) are ALWAYS writable and ALWAYS commit-includable regardless of
  any active claim — deliberate anti-log-jam tradeoff. The commit queue /
  `git:index/head` window is the serialisation mechanism, not the claim.
  (See PDR-026 amendment 2026-04-29.)
- **Plans** (`.agent/plans/`) — executable work plans forming a nested hierarchy from
  strategic overview down to hands-on implementation tasks:
  1. **Strategic index** — cross-collection overview
  2. **Collection roadmaps** — milestone sequence
  3. **Active execution plans** — YAML frontmatter, phased execution, and deterministic
     validation. Mature repos keep one primary active plan; completed plans usually stage before
     archive
  4. **Paused or parked workstreams** — incomplete but non-primary work expected to resume.
     Parked-in-place context must be labelled explicitly rather than implied
  5. **Platform-specific plans** — session-scoped implementation tasks and review checkpoints
     that are too ephemeral for the active plan itself
  6. **Value traceability** — every non-trivial plan states the outcome sought, the impact it
     should create, and the mechanism by which that impact creates value; otherwise the work is
     still under-framed
  7. **Documentation propagation** — before phase closure, propagate
     settled outcomes from plans into decision records, governance docs,
     READMEs, and affected Practice surfaces. Apply the consolidation workflow
- **Quality gates** — a multi-layered verification taxonomy covering
  formatting, type-checking, linting, static analysis, testing, mutation
  testing, build, and accessibility. No single layer is sufficient; the
  layers are complementary. Hard quality gates are always blocking. See
  `.agent/directives/principles.md` for the full taxonomy.
- **Specialist review** — preferred review evidence for non-trivial changes.
  Reviewer findings require explicit disposition. Findings classified as
  blocking, or findings that surface hard gate / rule failures, block closure;
  non-blocking findings do not automatically block completion.

## Artefact Map

| Location                                                                   | What lives there                                                                                                                                                |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.agent/directives/`                                                       | Principles, rules, and operational directives                                                                                                                   |
| `.agent/practice-core/`                                                    | Practice Core package: plasmid trinity, entry points, changelog, provenance, and required directories (`decision-records/` for portable Practice governance / PDRs / universal patterns, `incoming/` for the Practice Box) |
| `.agent/plans/`                                                            | Work planning — active, paused, archived, research, and optional supporting templates                                                                           |
| `.agent/memory/`                                                           | Institutional memory in three modes (see the host repo's `memory/` README via the practice-index): `active/` — knowledge loop (field notes, distilled, patterns); continuous during sessions; read at session start. `operational/` — continuity (repo-continuity, threads, tracks); refreshed per session; read at session resume. `executive/` — organisational contract (artefact inventory, reviewer catalogue, platform-surface matrix); refreshed only when artefact architecture evolves; ad-hoc lookup when taking a governed action. |
| `.agent/state/`                                                            | Live host-local state for operational coordination; collaboration state records shared log entries, active claims, advisory commit queue, closed claim history, decision threads, sidebars, joint decisions, and escalations. |
| `.agent/experience/`                                                       | Experiential records across sessions                                                                                                                            |
| `.agent/skills/`                                                           | Canonical skills — session workflows and passive capabilities (platform-agnostic)                                                                               |
| `.agent/sub-agents/`                                                       | Canonical reviewer / domain-expert prompt architecture (optional until installed)                                                                                |
| `.agent/prompts/`                                                          | Domain-specific handover prompts — stateful session context (local adaptation)                                                                                  |
| `.agent/research/`                                                         | Research documents and analysis. May contain a transient `notes/` holding bay (see the host repo's `research/` README via the practice-index)                   |
| Host exploration tier (see practice-index bridge)                           | Design-space explorations — option-weighing documents that inform ADRs and plans                                                                                |
| `.agent/reference/` (or equivalent)                                        | Curated library tier — owner-vetted, evergreen, deliberately-promoted read-to-learn material. Promotion-gated per [PDR-032](decision-records/PDR-032-reference-tier-as-curated-library.md) (substantiate / justify / owner-vet). |
| `.cursor/`, `.claude/`, `.gemini/`, `.github/`, `.agents/`, `.codex/`      | Platform adapters: thin wrappers and project config referencing canonical content                                                                                |
| Repo's ADR directory                                                       | Permanent architectural decision records (path varies by repo; see `practice-index`)                                                    |

### Minimum Operational Estate

The artefact map above describes what _can_ exist. A working Practice requires
a minimum estate to be _operational_: the portable Core, a local bridge, a
memory layer, a continuity host, a planning scaffold, platform truth for any
activated surface, and validators. Without these, workflows reference absent
sinks and the Practice is structurally present but inert. See
[practice-verification.md §Minimum Operational
Estate](practice-verification.md#minimum-operational-estate) for the
full specification including mandatory surfaces and the fresh-checkout
acceptance criteria.

### Vital Integration Surfaces

The Practice Core binds to the host repo through named integration
surfaces that create flows in both directions: Core → Repo
(orientation, via the entry-point chain, practice-index bridge,
start-flow skills, collaboration-state consultation, pattern discovery
skill, rule activation) and Repo → Core (feedback, via
capture/refinement/graduation surfaces, Practice Box inbound,
Practice/tooling feedback capture, collaboration-state audits,
ephemeral exchange outbound). Cross-cutting canonical
contracts (agent artefact architecture, quality-gate naming,
specialist capability pattern, continuity surfaces, ecosystem dev
tooling) make the bidirectional flows coherent across the Practice
network. Defensive integrations (owner-edited foundations, pedagogical
reinforcement, explorations tier) protect against specific failure
modes. See
[PDR-024](decision-records/PDR-024-vital-integration-surfaces.md)
for the full enumeration and `practice-verification.md` §Vital
Integration Surfaces for the verification checklist. A Practice
instance missing any vital surface is structurally present but inert.

## Plasmid Exchange

The Practice is not confined to a single repo. The portable part travels
as the **Practice Core package**: a bounded set of files plus required
directories in `.agent/practice-core/`. The contract comprises the
plasmid trinity (this file, practice-lineage, practice-bootstrap),
the verification companion, two entry points (README for humans, index
for agents), the changelog, the provenance file, and two required
directories: `decision-records/` (portable Practice-governance decisions
as PDRs, including universal patterns recorded with `pdr_kind: pattern`)
and `incoming/` (the Practice Box). The previous `patterns/` Core
directory and `practice-context/` peer companion were retired
2026-04-29 (PDR-007 amendment).

The Core contract is the **set of surfaces and their roles**, not a
file count. Growth by explicit decision (future PDR); no accretion.
See [index.md](index.md) for the full inventory. The trinity evolves
through real work; the remaining files prove, orient, record, and
trace. Each repo carries its own Practice instance — there is no
hierarchy.

**Exchange has two modes, one class, shared substrate** (named
2026-07-06; the inter-Practice collaboration protocol PDR governs the
second): **transformation** — dead material taken up at a pin, one
direction, integrated later (the transplant machinery, the Practice
Box, provenance chains) — and **conjugation** — two live agents on two
living estates, material negotiated and receipted in-session, both
directions in one window. Their lifecycles are complementary:
transformation founds an estate; conjugation keeps peer estates
repairing each other's drift for as long as both live. The Box and the
provenance chain serve both modes.

The trinity files carry YAML frontmatter with a `provenance` pointer
and the four fitness thresholds described in §Fitness Functions above.
The provenance file always travels with the Core package.

The mechanism is documented in [practice-lineage.md](practice-lineage.md), the evolution record:
how exchange, branching, and transplantation move the lineage forward across repos. Portable
governance decisions and universal patterns travel as **Core content** in
`practice-core/decision-records/` (the latter as PDRs with `pdr_kind: pattern`).
The previous `practice-context/` ephemeral exchange surface was retired
2026-04-29 (PDR-007 amendment); inbound substance now arrives via the
Practice Box at `.agent/practice-core/incoming/` and outbound substance
routes by shape per PDR-024.

**Self-containment**: all travelling content must carry the concept
itself — what it is, how it works, why it matters — never a pointer to
where a host repo documents it. No ADR numbers, no local paths, no
repo-specific entity names. A descriptive label is better than an opaque
number, but a label alone is still a pointer if the receiving repo has
never encountered it. The practice-index bridges portable concepts to
each host repo's local artefacts.

### The Practice Box

`.agent/practice-core/incoming/` is the canonical location for incoming Practice Core files. It
is normally empty. When files arrive:

- **At session start** (via start-right), agents alert the user.
- **At consolidation**, agents perform the full integration flow: check
  the provenance chain, compare against the full local Practice system
  (not just `practice.md` — also rules, skills, commands, and
  directives), apply the three-part bar, propose specific changes, and
  clear the box after integration.

### Meta-Principles

Principles about the Practice itself — how it evolves, travels, and stays coherent — are recorded in
their homes by intent: portable Practice-governance as PDRs in
[`decision-records/`](decision-records/); concepts intrinsic to the Practice's structure here in
`practice.md` (self-containment, the concept-level unit of exchange, the universal/domain-specific
split); and, at the repo tier, the host's own engineering principles in `principles.md` as
repo-specific cases that may be based on a portable PDR. Two carry directly. **If a behaviour must
be automatic, it needs a rule, not just a skill**: a skill is invoked, a rule fires unprompted, so
anything that must always happen is a rule. **Intent over mechanics**: a rule must convey what
matters and what failure looks like, not just the verb — a vague rule is an escape hatch.

## The Self-Teaching Property

The Practice is designed to be discoverable through use. `AGENT.md` links to
`principles.md`, which references `testing-strategy.md`. Commands and skills
structure the work, plans provide execution detail, and quality gates
validate the output. Where installed, sub-agents review work against the
same rules that guided its creation.
The field notes capture what went wrong, distillation extracts rules, and the rules
prevent repetition.

This self-teaching chain is recursion as method. Each layer reads the prior
layer's output as input and writes material the next layer can read: work feeds
capture, capture feeds refinement, refinement feeds graduation, graduation
feeds enforcement, and enforcement shapes future work. Practice Core is
therefore a recursive learning substrate, not a passive documentation store.

This self-teaching chain depends on the **Core → Repo orientation
surfaces** (Category A of the vital integration surfaces per
PDR-024): the entry-point chain, the practice-index bridge, the
start-flow skills, the pattern discovery skill, and rule activation.
Without them, the links between files exist on disk but are not
followed — the Practice is structurally present but inert. The
self-teaching property is not a property of the Core in isolation;
it is a property of Core + orientation surfaces operating together.

The Practice Maturity model (see [practice-lineage.md §Practice
Maturity](practice-lineage.md#practice-maturity)) provides diagnostic
criteria — from Level 1 (structurally present but inert) through
Level 4 (evolving). Hydration completeness requires operational
verification: the claimed/installed/activated audit. See
[practice-verification.md](practice-verification.md).

If you are new to a Practice-bearing repository, start with `.agent/directives/AGENT.md`. Follow
the links. The Practice will teach itself.

## Sustainability and Scaling

The Practice can span many files. This volume is managed, not
accidental — each layer has distinct lifecycles. Three mechanisms keep
it manageable: knowledge loop fitness functions (§The Knowledge Loop),
the consolidation workflow, and sub-agent architecture consolidation
(extracting common prompt patterns into shared templates).

Intentional repetition is a conscious trade-off: load-bearing doctrine may
appear in multiple first-contact surfaces so that contributors encounter it
early. DRY matters for code; discoverability matters for onboarding. The risk
is formulation drift, mitigated by the consolidation workflow.

The Practice should be restructured if: consolidation cannot keep pace with
file creation, the distillation cycle takes longer than one session, semantic
search for a core concept exceeds the host-defined small-result threshold with
equally-weighted hits, or agents
consistently exhaust context windows reading overlapping content. The last
two are leading mechanical indicators measurable before human perception
catches up.
