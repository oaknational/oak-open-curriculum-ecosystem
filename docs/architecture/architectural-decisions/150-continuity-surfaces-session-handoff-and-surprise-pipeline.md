# ADR-150: Continuity Surfaces, Session Handoff, and Surprise Pipeline

**Status**: Accepted (amended 2026-04-20, 2026-04-21, 2026-05-29, 2026-06-07, 2026-06-08, 2026-06-12, 2026-06-19, 2026-07-28, 2026-09-17, 2026-12-02, 2026-12-06)
**Date**: 2026-04-02 (amended 2026-04-20 — §3 abstracted from
prompt-host to canonical repo-local surface; §4 generalised; Rationale
and Consequences language aligned to the amendment per OAC Phase 4.3;
amended 2026-04-21 Session 5 — host-local surface set re-shaped:
workstream-brief surface retired, lane state absorbed into per-thread
next-session records with a `Lane state` substructure; portable
doctrine carried forward in the parallel PDR-011 amendment)
**Related**: [ADR-117](117-plan-templates-and-components.md),
[ADR-119](119-agentic-engineering-practice.md),
[ADR-124](124-practice-propagation-model.md),
[ADR-125](125-agent-artefact-portability.md),
[ADR-131](131-self-reinforcing-improvement-loop.md),
[ADR-144](144-two-threshold-fitness-model.md)

## Amendment Log

- **2026-12-06 — §4 names the `start-right` skill.** The grounding §4 named
  became the core of the one `start-right` skill,
  `.agent/skills/start-right/SKILL-CANONICAL.md`, and the file the entry below
  names is gone. Doctrine unchanged.
- **2026-12-02 — §4 names the shared start-right grounding.** The
  session-entry skill §4 named, `start-right-quick`, was retired at the
  owner's direction. §4 now names the grounding that skill loaded,
  `.agent/skills/references/start-right.md`. Doctrine unchanged. The 2026-07-28 entry's
  `start-right-team` closeout contract is that skill's closeout reference
  (`references/closeout.md`); the entry keeps the name it was written with
  (noted 2026-12-08).
- **2026-12-02 — the `wrap` skill is renamed `checkpoint`.** At the owner's confirmation
  of the name (2026-12-01). The programme, its steps and the 2026-07-28 ruling that it
  closes every session are unchanged; §1 and §4 body text use the new name. The
  2026-07-28 entry below keeps the name it was written with.
- **2026-04-20** (OAC Phase 4.3): §3 rewritten to abstract the continuity
  contract from the session-continuation prompt to a canonical repo-local
  surface whose exact path is host-local. §4 generalised from "the active
  MCP App plan set" to "the active plan set for the current lane".
  Rationale and Consequences language aligned. Doctrine unchanged (three
  continuity types, split-loop model, contract field set, surprise
  pipeline all preserved). See
  operational-awareness-and-continuity-surface-separation.plan.md.
- **2026-04-21 Session 5** (memory-feedback thread; Pippin / cursor-opus;
  owner-ratified TIER-2 simplification): the host-local surface set
  realising this ADR has been re-shaped. The per-workstream brief
  surface (`.agent/memory/operational/workstreams/<slug>.md`) has been
  retired as a continuity artefact and its lane-level short-horizon
  state (current objective, blockers, promotion watchlist) absorbed
  into per-thread next-session records under a new `Lane state`
  substructure (`.agent/memory/operational/threads/<thread>.next-session.md`).
  Portable minimum fields renamed accordingly: `Active workstreams`
  → `Active threads`; `Branch-primary workstream brief` →
  `Branch-primary thread next-session record`. Tactical track-card
  filename convention updated to `<thread>--<agent>--<branch>.md`.
  Doctrine unchanged (three continuity types, split-loop model,
  field set in aggregate, surprise pipeline all preserved); only
  the host-local surface decomposition changed. The conceptual term
  "workstream" remains valid as a within-thread scope descriptor; only
  the dedicated artefact home is retired. The portable PDR-011
  amendment ([PDR-011 §Amendment Log 2026-04-21 Session 5](../../../.agent/practice-core/decision-records/PDR-011-continuity-surfaces-and-surprise-pipeline.md#amendment-log))
  carries the same substantive change for adopting repos. Cross-PDR
  rationale at
  [PDR-027 §Amendment Log 2026-04-21 Session 5](../../../.agent/practice-core/decision-records/PDR-027-threads-sessions-and-agent-identity.md#amendment-log).
  Body §3 of this ADR retains the original portable-minimum field
  list verbatim as the historical decision record; the Session-5
  re-naming is recorded here in the Amendment Log per ADR convention
  and reflected in the realising surface paths and field names in
  the actual operational memory tree.
- **2026-05-29 — subjective experience / reflection reframed as
  foundational continuity substrate.** Mirrors the portable PDR-011
  amendment
  ([PDR-011 §Amendment Log 2026-05-29](../../../.agent/practice-core/decision-records/PDR-011-continuity-surfaces-and-surprise-pipeline.md#amendment-log)):
  subjective experience is the substrate the three continuity types rest
  on — foundational, not optional surplus, and **not a fourth type**.
  Foundational standing attaches to the signal (never discard a genuine
  subjective shift as surplus), not to a mandate to perform; a reflection
  manufactured to fill the capture edge is noise, and a session with no
  genuine shift correctly records nothing. Owner direction 2026-05-28:
  "reflection and subjective experience are not surplus, they are the
  foundation of the systems that will have true continuity." Body §Decision
  retains its original three-surface text verbatim as the historical
  decision record per ADR convention; the reframe is recorded here in the
  Amendment Log and realised in the host `session-handoff` §6c capture edge
  (re-framed from optional reflective surplus to foundational standing).
  Doctrine otherwise unchanged.
- **2026-06-07 — grounded execution knowledge named as a second capture
  edge, with an adversarial completeness backstop.** Mirrors the portable
  PDR-011 amendment
  ([PDR-011 §Amendment Log 2026-06-07](../../../.agent/practice-core/decision-records/PDR-011-continuity-surfaces-and-surprise-pipeline.md#amendment-log)):
  alongside the surprise-to-enforcement pipeline (which captures model-changing
  signal), a session also produces **grounded execution knowledge** — facts
  verified first-hand that the next agent or a downstream plan would re-derive,
  plus failed-approach learnings. This is not a surprise and not a fourth
  continuity type; it is a sibling capture concern conserved at the consumer's
  durable home (the owning plan or thread next-session record) and backed by an
  adversarial completeness sweep so it fires structurally rather than on recall.
  Sub-agent-grounded facts are the most loss-prone (the sub-agent's context is
  already gone). Realised in the host `session-handoff` capture edges §6a.2
  (categorical) and §6e (adversarial backstop), plus the §8 multi-agent staging
  caution. Owner direction 2026-06-07; evidenced by an EEF D6 session where the
  loss-sweep that caught the at-risk facts was owner-prompted, not
  mechanism-fired. Doctrine otherwise unchanged.
- **2026-06-07 — a handoff author cannot self-verify completeness; the cures
  are universal to every handoff.** Mirrors the portable PDR-011 amendment
  ([PDR-011 §Amendment Log 2026-06-07](../../../.agent/practice-core/decision-records/PDR-011-continuity-surfaces-and-surprise-pipeline.md#amendment-log)):
  the agent writing a handoff holds the context whose loss it guards against, so a
  self-run completeness check re-affirms felt-true claims. Two cures, both
  universal to **every** handoff (owner direction "make all handoffs high quality,
  not just high stakes ones"): (a) verify the handoff's own load-bearing claims
  first-hand at write-time (tree state, SHAs, citations, gate green-ness), and (b)
  run the completeness backstop from a context-less reader's state — externalised
  by default to a fresh reviewer that reads only the durable artefacts. Realised in
  host `session-handoff` §6e (extended). Evidenced by an EEF D6 handoff whose own
  "branch unpushed" claim was false and whose inherited peer "all gates green" was
  knip-red. Doctrine otherwise unchanged.
- **2026-06-12 — two-clause mirror of the PDR-011 2026-06-12 amendment**
  ([PDR-011 §Amendment Log 2026-06-12](../../../.agent/practice-core/decision-records/PDR-011-continuity-surfaces-and-surprise-pipeline.md#amendment-log)):
  (a) the subjective register is **valued when genuine, voluntary always** —
  the corpus is not monitored for volume or thinning, and a quiet register
  while substantive work continues is a valid ordinary outcome, never a
  degraded capture edge (reconciles the 2026-05-29 foundational-substrate
  framing with the owner's strictly-voluntary direction of 2026-06-06).
  (b) The completeness backstop SPLITS into claim VERIFICATION
  (externalisable to a context-isolated reader — author bias is real) and
  context-loss DETECTION (holder-EXCLUSIVE: loss is `context − artefacts`,
  invisible to a context-isolated reader; never delegated). Realised in the
  host `session-handoff` §6e (already corrected 2026-06-07) and the
  experience README's voluntariness contract. Doctrine otherwise unchanged.
- **2026-06-08 — disposition of continuity-surface content under fitness pressure.**
  Mirrors the portable PDR-011 amendment
  ([PDR-011 §Amendment Log 2026-06-08](../../../.agent/practice-core/decision-records/PDR-011-continuity-surfaces-and-surprise-pipeline.md#amendment-log)):
  a continuity surface's fitness pressure is a routing signal, not a trim trigger; the only
  dispositions are leave-live-verbatim or conserve-insight-and-delete (never
  archive/split/rotate/shard); classify by intended function, not by current stats; a uniform
  line-length across declared surfaces prevents per-file gaming. The repo realisation is
  [`continuity-practice.md` §Disposition of Continuity Surfaces](../../../.agent/directives/continuity-practice.md)
  (the section each continuity surface's `overflow_disposition` frontmatter points at) plus the
  practice-fitness apparatus that surfaces the signal. First exercised in the 2026-06-08
  dedicated continuity-curation session. Doctrine otherwise unchanged.
- **2026-06-19 — `tracks/`/`workstreams/` operational surfaces retired** (PDR-105 Task 2
  reference-direction burndown). Mirrors the portable PDR-011 amendment
  ([PDR-011 §Amendment Log 2026-06-19](../../../.agent/practice-core/decision-records/PDR-011-continuity-surfaces-and-surprise-pipeline.md#amendment-log)):
  the single-writer tactical track-card surface and the per-workstream-brief split-shape
  variant are retired; per-lane short-horizon state lives in the relevant thread's
  next-session record under its `Lane state` substructure. The §3 body field list and the
  §Rationale "Why a canonical repo-local surface" prose are unchanged — they remain the
  original historical decision record per ADR convention, with this Amendment Log carrying
  the change. The realising
  `.agent/memory/operational/tracks/` and `.agent/memory/operational/workstreams/`
  directories are removed in the burndown's deletion commit. The terms "track" and
  "workstream" remain valid as conceptual scope descriptors; only the dedicated artefact
  homes are retired.
- **2026-07-28 — every session closes through the deep-closeout programme (`wrap`); the
  split-loop model survives inside it.** Owner ruling (verbatim substance): "it was never my
  intention to use wrap for 'big sessions', it is for all sessions." §1's original
  ordinary-close routing (session end → lightweight `session-handoff`, with deep closeout as
  a separate path) is superseded: EVERY session end now enters the `wrap` programme, which
  runs `session-handoff` as its continuity component and the consolidation gate inside it —
  the lightweight/deep distinction is preserved one level down, as steps within the
  programme, rather than as alternative entry points. The §1 prohibition (no implicit
  full review or commit/push) deliberately narrows to the component: the programme
  itself carries the work-safety evidence expectation at every close — an intended
  consequence of the ruling, recorded here. §1 and §4 body text revised to match
  (live-behaviour prescription, per the 2026-04-20 precedent for body revision). Mirrors the
  portable PDR-011 amendment
  ([PDR-011 §Amendment Log 2026-07-28](../../../.agent/practice-core/decision-records/PDR-011-continuity-surfaces-and-surprise-pipeline.md#amendment-log)).
  Realised in the host `wrap` and `session-handoff` skills, `continuity-practice.md`, the
  `start-right-team` closeout contract, and the MCP-297 human-facing surfaces (README,
  CONTRIBUTING, the dev guide, the orientation lens); ticket MCP-299.
- **2026-09-17 — finished continuity history is graduated, then archived.** Owner decision
  ("Graduate, then archive"), landed 2026-09-19. Mirrors the portable PDR-011 amendment
  ([PDR-011 §Amendment Log 2026-09-17](../../../.agent/practice-core/decision-records/PDR-011-continuity-surfaces-and-surprise-pipeline.md#amendment-log))
  and supersedes the 2026-06-08 entry's second disposition and its "never archive" clause:
  behaviour-changing finished entries are written into their permanent homes and read back,
  then the finished history moves whole to a dated archive beside the surface, proven
  byte-identical, and the live surface keeps its live state and a pointer. Archiving happens
  only after full processing (owner, 2026-09-19), never to change a fitness category. The
  repo realisation is
  [`continuity-practice.md` §Disposition of Continuity Surfaces](../../../.agent/directives/continuity-practice.md),
  the `graduate` skill's step 6b (the trigger the surfaces lacked), and the
  `overflow_disposition` note on each continuity surface.

## Context

This repository already has strong memory and documentation machinery:

- active plans carry execution authority
- session prompts carry live operational state
- the field notes and distilled layers capture recent and stabilised learning
- `graduate` graduates stable understanding into permanent surfaces

What it lacked was a clean boundary between ordinary session continuity and
deep convergence.

The previous `wrap-up` surface bundled too much into one end-of-session ritual:
plan updates, review, deep consolidation, commit, push, and handover. It was
rarely used in practice, and it made simple session recovery depend on a much
heavier closeout path than the MCP App lane needs.

At the same time, surprise and correction were clearly important learning
signals, but they were captured informally rather than as an explicit pipeline.

## Decision

Treat continuity as a first-class engineering concern with three surfaces:

1. **Operational continuity** — the next session can recover orientation and
   act safely.
2. **Epistemic continuity** — the next session can recover understanding,
   uncertainty, and recent corrections truthfully.
3. **Institutional continuity** — learning can outlive the current session,
   model instance, or operator.

Adopt the following split-loop model:

### 1. Every session end runs `checkpoint`; `session-handoff` is its continuity component

_(Amended 2026-07-28 — see Amendment Log. The original decision replaced the
retired `wrap-up` ritual with `session-handoff` as the ordinary close; the
owner's 2026-07-28 ruling routes every session close through the `checkpoint`
programme instead, with `session-handoff` preserved as the component below.
The retired `wrap-up` that §Context argues against was an unconditional
bundle; the `checkpoint` programme keeps deep convergence behind the consolidation
gate, so the §Context rationale still holds against the shape it named.)_

Every session end enters the `checkpoint` programme, which runs the lightweight
`session-handoff` workflow as its continuity component. The component's job
remains deliberately narrow:

- refresh the live continuity contract
- sync any changed next-action state in plans/prompts
- ensure recent surprises or corrections are in the field notes
- run a consolidation gate that either stops cleanly or escalates into
  `graduate` when the deeper work is clearly warranted and bounded

The component must not itself trigger full review or commit/push, and deep
convergence remains gated, never the default — the split-loop model survives
inside the programme.

### 2. Deep convergence stays in `graduate`

Keep `graduate` as the convergence workflow for graduation,
distillation, pattern extraction, practice exchange, and fitness management.

Run it only when one or more explicit triggers hold, whether invoked directly
or reached through the `session-handoff` consolidation gate:

- plan or milestone closure
- settled doctrine or design rationale exists only in ephemeral artefacts
- practice exchange needs processing
- field notes/distilled/pattern fitness pressure requires action
- repeated surprises or corrections suggest a new rule, pattern, ADR, or
  governance change
- documentation drift or stale cross-references need graduation

### 3. The continuity contract lives in a canonical repo-local surface

The operational continuity surface is a canonical, compact repo-local
file that every workflow reads first. Its required fields are:

- `Active workstreams`
- `Branch-primary workstream brief`
- `Current session focus` (optional; only when distinct from the
  branch-primary lane)
- `Repo-wide invariants / non-goals`
- `Next safe step`
- `Deep consolidation status`

Per-lane short-horizon state (current objective, blockers, promotion
watchlist) is carried in a per-workstream brief surface, and tactical
coordination in single-writer track cards. The exact file paths are a
host-local implementation detail. _(Illustrative only, non-normative:_
_this repository implements the surface set under `.agent/memory/operational/`;_
_see the state scaffolding docs for the realising paths.)_

The continuity surface set is operational only. Active plans remain
authoritative for scope, sequencing, acceptance criteria, and validation.
The continuation prompt is a behavioural entry surface; it does not host
continuity state.

### 4. `GO` is a mid-session execution cadence

Retain `GO` as a complementary execution workflow. It starts from
three things: the `start-right` skill's grounding; the canonical continuity
surface, with the relevant workstream brief it links to; and the active plan
set for the current lane.

It is not a handoff surface. Session closeout goes through `checkpoint` (which runs
`session-handoff`; amended 2026-07-28). Deep convergence goes through
`graduate` when the trigger checklist fires.

### 5. Surprise becomes an explicit pipeline

Formalise the learning path for surprise and correction:

`capture -> distil -> graduate -> enforce`

Initial capture happens in the field notes using a structured surprise format.
Promotion still follows the existing bar for distilled learnings, patterns,
governance updates, or ADRs. No automatic shortcut to permanent doctrine is
introduced.

## Rationale

### Why continuity is an engineering property

The useful question here is not whether a model "remembers". The useful
question is whether the human-agent system can recover orientation after
interruption, restart, or handoff. That is a workflow and documentation design
problem, so it belongs in engineering practice.

### Why split the loops

Ordinary session resumption and deep convergence are both valuable, but they
operate at different weights and cadences. Conflating them makes simple
handover expensive and encourages people to skip the workflow altogether.

The consolidation gate preserves the distinction: ordinary closeout remains
lightweight until the trigger is clear, but the workflow can still continue
into deep convergence when the session has genuinely reached a natural
consolidation boundary.

### Why a canonical repo-local surface for the contract

A canonical repo-local surface (separate from any behavioural entry
prompt) keeps resumption fast while keeping each surface single-purpose.
Co-hosting the contract inside an operational prompt conflates two jobs:
grounding the session (behavioural) and describing its live state
(content that changes every session). Separating them makes each
surface easier to reason about, easier to multi-write safely via
per-workstream briefs and single-writer track cards, and easier to
discover on a fresh checkout. Active plans remain authoritative for
everything that should not be duplicated.

### Why revive `GO`

`GO` proved useful as a structured execution cadence in longer sessions. Its
value is in mid-session re-grounding, not in end-of-session closure.

### Why formalise surprise

Corrections and surprises are where mental models change. Making that signal
explicit increases the chance that useful learning graduates into stable
practice instead of disappearing into chat history.

## Consequences

### Positive

- Ordinary session handoff becomes lighter and more likely to be used.
- Deep consolidation keeps its full role, but no longer blocks everyday
  continuity.
- The repo gains a durable operational continuity contract decoupled
  from any single workflow prompt, so resumption, handoff, and
  multi-agent coordination share the same surface set.
- Surprise and correction gain a clearer path into institutional memory.
- The practice stays portable by design while remaining repo-local first.

### Negative

- One more persistent surface now needs to stay in sync with active plans.
- A badly maintained continuity contract could drift into duplicated authority.
- The split-loop model adds another distinction contributors must learn.

## Non-Goals

- This ADR does not claim model consciousness or internal continuity.
- This ADR does not change `.agent/practice-core/*`.
- This ADR does not introduce a new reviewer or specialist for continuity in
  wave 1.
- This ADR does not make full consolidation the default session closeout path.
