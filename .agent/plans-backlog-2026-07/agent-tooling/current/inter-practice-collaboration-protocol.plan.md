---
name: Inter-Practice Collaboration Protocol
overview: >
  Establish a genuine protocol — not a per-session hack — for agents whose
  worktree lives in one Practice repo while their coordination home lives in
  another. Repo-reference vocabulary, declared coordination home, join
  ceremony, foreign-substrate discipline, identity display, and the first
  cross-Practice knowledge-flow probe.
lineage:
  serves_thread: agentic-engineering-enhancements
  serves_stream: agent-tooling — multi-agent collaboration substrate
  strategic_choice: >
    The Practice is an ecosystem, not a collection of clones (owner,
    2026-07-05): repos evolve independently and collaborate through a named,
    versioned protocol, never through assumed convention-identity.
  derives_from: ./multi-agent-collaboration-protocol.plan.md
related_plans:
  - ./coordination-home-cli-path-defaulting.plan.md
  - ./statusline-primary-worktree-rows.plan.md
  - ./session-and-team-state-statusline-icons.plan.md
related_doctrine:
  - docs/architecture/architectural-decisions/197-coordination-home-owns-registry-state.md
  - .agent/practice-core/decision-records/PDR-027-threads-sessions-and-agent-identity.md
  - .agent/practice-core/decision-records/PDR-076-agent-identity-tuple-and-body-file-frontmatter.md
  - .agent/rules/no-machine-local-paths.md
  - .agent/rules/practice-core-portability.md
first_instance: >
  2026-07-05 — the oak primary checkout @ feat/corpus_research_enhancements
  as the worktree and the coordination home in a Practice repo; Wolf rides
  Vigil (25ece9) ran the first live cross-Practice join manually and recorded
  the frictions this plan cures.
last_updated: 2026-07-13
todos:
  - id: ws0-protocol-pdr
    content: "WS0 — Author the inter-Practice collaboration protocol v1 as a practice-core PDR that TRAVELS ON THE PLASMID (portable, repo-neutral, placed in the propagating decision-records/ set so every transplant receives it by construction) plus the oak ADR phenotype note. Frames conjugation as the Core exchange model's second mode alongside transformation. Clauses: repo-reference vocabulary, coordination-home declaration, join ceremony, foreign-substrate discipline, identity display, adoption/versioning model, exchange handshake (concepts-vs-pointers layering)."
    status: done
  - id: ws0b-two-exchange-modes
    content: "WS0b — Amend the Core exchange model (practice-lineage.md / practice.md portable surfaces) to name TWO modes of horizontal Practice transfer: transformation (existing dead-material uptake at a pin — the transplant/manifest machinery) and conjugation (live bidirectional negotiated exchange — this protocol). Name their shared substrate (incoming box, provenance chains) and complementary lifecycles. This is the reframe that makes inter-Practice comms an extension of an existing Core model, not a bolt-on."
    status: done
    depends_on: [ws0-protocol-pdr]
  - id: ws0c-conformance-and-versioning
    content: "WS0c — Define the minimum conformance contract that makes a repo 'speak the protocol' (incoming box; threadable comms substrate; the two-sided concepts-vs-pointers layering guard; identity-with-prefix; a declared coordination-home mechanism) and a self-reporting conformance+version check (practice-verification.md phenotype). Each repo declares the protocol version it speaks; the join ceremony negotiates version. This is what lets the ecosystem evolve without lockstep — portable spec, local phenotype, conformance gate, exactly as PDR→ADR already works."
    status: done
    depends_on: [ws0-protocol-pdr]
  - id: ws0e-shared-schema
    content: "WS0e — Author the SHARED SCHEMA (owner-directed 2026-07-05): a versioned machine-readable schema of the cross-estate wire shapes (exchange-relevant comms-event fields, claim repo_ref, exchange-envelope/box-file frontmatter), Core-carried so every exchanging estate validates inbound foreign material against the SAME schema. Encode the version-family compatibility contract: within one MAJOR, additive-optional only (newer parses under older by ignoring unknown-optional; older stays valid under newer); a breaking wire change is a MAJOR bump / new family; cross-family contact is a typed refusal, never best-effort parse. The schema is the artefact that makes divergence SAFE, not merely tolerated."
    status: done
    depends_on: [ws0-protocol-pdr]
  - id: ws0d-discoverability
    content: "WS0d — Make the protocol discoverable-by-construction: a portable rule that FIRES on the cross-repo condition (worktree-repo ≠ coordination-home-repo, or COLLABORATION across Practice repos — writes, claims, registration; read-only looks are unceremonied and quiet-estate solo writes take the lighter governance path, per the 2026-07-13 scoping) pointing at the join-ceremony skill, plus an AGENT.md/entry-point pointer — both in the propagating Core set so a fresh agent in a freshly-transplanted repo finds the ceremony without being told."
    status: done
    depends_on: [ws0-protocol-pdr, ws4-skill]
  - id: ws1-cycle-1-env-override
    content: "WS1 cycle 1: failing unit test for PRACTICE_COORDINATION_HOME resolution order (explicit flag > env > git-native) + loud rejection of a missing/substrate-less path, then the resolveCoordinationHome product change. One commit. Tree green at end. DONE 2026-07-05 (Cricket lifts Echo, f31faec62): seam + loud validation landed incl. reviewer-raised absolute-path guard; test file re-classified integration; explicit-flag wiring test + one composition-edge wrapper routed to coordination-home-cli-path-defaulting."
    status: done
  - id: ws2-cycle-1-repo-ref-schema
    content: "WS2 cycle 1: schema-first additive repo_ref (origin + branch; checkout path stays machine-local) on claims/heartbeat surfaces + origin-normalisation helper, test+code in one commit."
    status: pending
    depends_on: [ws0-protocol-pdr]
  - id: ws3-cycle-1-statusline-prefix
    content: "WS3 cycle 1: statusline displays agent name WITH session_id_prefix — failing render test + product change in one commit. DONE 2026-07-05 (Cricket lifts Echo): identityPrefix on StatuslineParts (required — compile-forced at every composer); formatIdentity renders name (prefix) with the PDR-027 unknown fallback; raw name still feeds session-shape matching; the slice(0,6) derivation consolidated to one canonical sessionIdPrefix helper across its three literal sites; live adapter run renders Cricket lifts Echo (2fffa2)."
    status: done
  - id: ws4-skill
    content: "WS4 — Author the portable inter-practice-collaboration skill (SKILL-CANONICAL + .claude adapter): join ceremony checklist, foreign-substrate discipline, home declaration, alias mapping, worked example from the 2026-07-05 first instance."
    status: done
    depends_on: [ws0-protocol-pdr]
  - id: ws6-knowledge-flow-probe
    content: "WS6 — First cross-Practice knowledge-flow probe: an adoption assessment for oak of exchanged recomputable plan/team-state doctrine and high-context-efficiency worker-agent material, routed to the owning surfaces. DONE 2026-07-05 (Cricket lifts Echo): .agent/reports/agentic-engineering/teaching-bundle-adoption-assessment-2026-07-05.md — §3 workers transplant (new sub-agent-estate lane), §1 proofs into ADR-200 WS2, §2 sequenced on OQ5/F-44, §4 folds into WS0b, §5 reconciles into WS0 (tier ladder answers owner gate b)."
    status: done
  - id: ws7-docs-and-gates
    content: "WS7 — Documentation propagation (worktree-hygiene rule cross-reference, agent-collaboration directive, frictions register) and full quality gates on the integrated delivery."
    status: pending
    depends_on: [ws1-cycle-1-env-override, ws2-cycle-1-repo-ref-schema, ws3-cycle-1-statusline-prefix, ws4-skill]
isProject: false
---

# Inter-Practice Collaboration Protocol

**Last Updated**: 2026-07-13
**Status**: 🟢 IN EXECUTION (current/) — WS0 family (protocol PDR, two-mode
reframe, conformance ladder, wire schema, discoverability rule), WS1 c1,
WS3 c1, WS4 skill, and WS6 all landed (todo states above are true); WS2
and WS7 remain
**Scope**: Make cross-repo (cross-Practice) agent collaboration a named,
versioned protocol implemented by each repo on its own terms.

---

## Context

**Why (the impact).** The Practice is an ecosystem of independently-evolving
repos, not clones. Its whole value is horizontal knowledge flow between
estates. Without a protocol that flow only works when an expert agent
hand-carries it (the first live exchange hit six distinct friction classes
doing it manually). Making inter-Practice communication first-class means any
agent, in any freshly-transplanted Practice repo, can join a foreign estate
and exchange safely with zero prior knowledge of it. The Practice Core models
two modes of estate-to-estate transfer: **transformation** (dead material
taken up at a pin: the transplant machinery) and **conjugation** (live,
negotiated, bidirectional); this protocol is the second.

On 2026-07-05 a session whose worktree was the oak primary checkout (branch
`feat/corpus_research_enhancements`) and whose coordination home was in a
Practice repo ran the first cross-Practice arrangement. The live join worked
with zero code change, and surfaced exactly three frictions:

1. **Coordination-home resolution is repo-bound.** `resolveCoordinationHome`
   (`agent-tools/src/collaboration-state/coordination-home.ts`) resolves the
   primary checkout of the *current* git repository. A home in another repo
   requires explicit `--comms-dir`/`--active` on every call, and a relative
   path silently lands worktree-local (the F-41 hazard, now live on every
   invocation).
2. **Claims and heartbeats cannot say which repo their areas live in.** Area
   patterns and `--branch` implicitly resolve against the host repo; a claim
   on an oak branch written into the home repo's registry reads as a claim on
   the home repo's paths.
3. **Identity names diverge per repo.** The same session env seed resolves to
   a different name under each repo's derivation. `session_id_prefix` is the only cross-repo join key, and no
   display surface shows it next to the name.

Owner direction (2026-07-05, verbatim intent): yes to the env override, but
as part of "a genuine inter-repo protocol established, not just figuring out
how to hack the current system to work"; yes to repo qualification carrying
**two coordinates** — the git origin address and the local checkout path —
because "repo" is ambiguous across local checkouts and remotes; statusline
must display names with the session id prefix; and "we'll need an inter-repo,
or inter-Practice collaboration skill."

### Existing capabilities this builds on

- ADR-197: one checkout owns shared registry state — the coordination-home
  concept; this plan extends *where* that home may be, not what it owns.
- `resolveCoordinationHome` + the queued
  [`coordination-home-cli-path-defaulting`](./coordination-home-cli-path-defaulting.plan.md)
  plan (the F-41 CLI tail): every command that gains a
  `resolveCoordinationHome` default automatically honours the WS1 override
  once it lands. Composition, not overlap.
- PDR-027/PDR-076 identity tuple: `session_id_prefix` already travels on
  every signed surface; the ecosystem join key exists — it is only invisible.
- The completed intra-repo
  [`multi-agent-collaboration-protocol`](./multi-agent-collaboration-protocol.plan.md)
  estate (claims, comms events, conversations, escalations).

---

## Making It First-Class Across the Ecosystem (the framing)

"First-class in all Practice repos" cannot mean identical code everywhere —
that is the clone-pressure the ecosystem principle forbids. It means the same
thing every other Core capability means: a **portable spec that propagates on
the plasmid, a local phenotype per repo, and a conformance gate that keeps the
phenotypes interoperable** — exactly how a portable PDR becomes a per-repo ADR
today. First-classness has four load-bearing properties, and today's live run
retired the expensive uncertainty behind each:

1. **It travels by construction.** The protocol is a Core PDR in the
   propagating `decision-records/` set. A freshly-transplanted repo receives
   inter-Practice capability without re-deriving it (WS0).
2. **It is discoverable.** A portable rule fires on the cross-repo condition
   and points at the join-ceremony skill; an entry-point pointer names it. A
   fresh agent finds the ceremony without being told (WS0d).
3. **It is conformance-checkable and versioned.** A minimum contract defines
   "speaks the protocol"; each repo self-reports conformance and the version
   it speaks; the join ceremony negotiates version. The ecosystem evolves
   without lockstep (WS0c).
4. **It is mechanised at recurrence, not before.** The manual handshake
   becomes a `practice-exchange` CLI at the second exchange. Each repo generates its own
   phenotype of the CLI from the portable spec.

**The deeper reframe: conjugation is the Core exchange model's missing mode.**
The Practice Core already models one kind of horizontal transfer between
instances — *transformation*: dead material taken up at a pin, one direction,
integrated later (the transplant manifest, the incoming box, provenance
chains). Today introduced the second — *conjugation*: two live agents on two
living estates, material negotiated and receipted in-session, both directions
in one window. They are the same class (Practice-to-Practice transfer) and
share substrate (the incoming box and provenance chains serve both). So this
protocol is not a new subsystem bolted onto the Core — it *completes* the
Core's exchange model. WS0b makes that explicit on the portable surfaces.

## The Protocol (v1 design — WS0 ratifies as a PDR)

1. **Repo-reference vocabulary.** A repo reference is two coordinates:
   `origin` (normalised remote address — host/org/repo, durable and
   portable, MAY appear in tracked artefacts) and `checkout` (absolute local
   path to a specific working copy — machine-local, lives ONLY in session
   env or untracked local state per `no-machine-local-paths`). A worktree
   reference adds `branch`. Canonical pattern-string form:
   `<origin-shorthand>#<branch>`.
2. **Coordination-home declaration.** `PRACTICE_COORDINATION_HOME` names the
   home checkout root in the session environment. Resolution order
   everywhere: explicit CLI flag > `PRACTICE_COORDINATION_HOME` > git-native
   primary-checkout resolution. A declared home that does not exist or holds
   no recognisable collaboration substrate is a loud failure, never a silent
   fallback.
3. **Join ceremony.** On joining a foreign substrate: FIRST read the home
   estate's write-governance — naming/vocabulary doctrine, comms conventions,
   exchange paths — because guest writes are bound by the home's rules, not
   the guest's. The ceremony's object is AGENT COMMUNICATION (PDR-125
   clause 3 as amended 2026-07-13): a solo write into a QUIET estate needs
   the home's write governance and a fresh branch off its latest main; the
   identity/registration/watcher/adoption machinery binds at the first
   comms write, claim, or registration. For the communicating join: resolve
   identity with the HOME repo's own derivation; the first comms write
   declares the FULL identity block of the home identity contract (name,
   canonical `id`, explicit `platform`/`model`, `session_id_prefix` as the
   join key, `seed_source` — the shared wire schema's required minimum
   stays the four fields), plus native-repo alias(es), the worktree
   repo-reference (origin + branch), and coordination posture. Claims opened
   on the foreign substrate carry the repo-qualified area form. Worked
   violation that ratified the first-read step: the 2026-07-05 join event
   broke the home's naming doctrine, which the guest had not read;
   self-reported on the home's stream the same session.
4. **Foreign-substrate discipline.** Write to a substrate only with that
   substrate's own tooling, schemas, and conventions. Reads from another
   repo's tooling are permitted only behind schema validation that refuses
   loudly on mismatch. The Practice is an ecosystem: one Practice repo's
   conventions, numbering, and derivations are its own.
5. **Identity display and the join key.** DERIVED names are repo-local
   derivations and stay so (converging them is clone-pressure); a declared
   owner/operator override outranks derivation (PDR-125 clause 5 as amended
   2026-07-13). Every rendered identity surface
   — statusline, comms headings, claim listings — shows
   `<name> (<session_id_prefix>)`. The **session_id_prefix is the join key**,
   and it identifies a SESSION: one session presents different names across
   estates (proven live 2026-07-05). A SUCCESSOR is a NEW session — new seed,
   new prefix, therefore (for DERIVED names) a new name in every estate. The anomaly
   rule: *same name + different prefix* = anomaly (surface and VERIFY before
   accepting — PDR-125 clause 5 as amended 2026-07-13: a rare legitimate
   derived collision is possible with finite wordlists and the
   `(agent_name, id)` key disambiguates; a DECLARED owner/operator override
   may legitimately recur across prefixes). A
   pre-positioning handoff event from the outgoing session authorises the
   successor; the peer verifies ALL pre-positioned successor details — the identity tuple
   (its own prefix + cross-estate alias) AND the seating, timing, and
   commissioned scope — at the successor's team-start, never assuming any
   pre-positioned detail carries over.
6. **Adoption and versioning — shared spec AND shared schema, not shared
   code** (owner-sharpened 2026-07-05). Three distinct layers travel on the
   plasmid, each repo phenotypes only the last:
   - **Shared spec** — the portable PDR (prose contract: the clauses here).
   - **Shared schema** — a versioned, machine-readable schema of some kind for
     the cross-estate wire shapes (the comms-event fields exchange relies on,
     the claim `repo_ref`, the box-file/exchange-envelope frontmatter). It is a
     Core-carried artefact, not a per-repo re-derivation, so two estates
     validate inbound foreign material against the SAME schema and a mismatch
     is a typed refusal, not a silent misread. This is what makes the
     divergence safe rather than merely tolerated.
   - **Local code** — each repo implements its own CLI/validators against the
     shared schema. No repo implements another repo's phenotype.

   **Version-family compatibility contract.** Each repo declares the protocol
   version it speaks. Within one version family (same MAJOR), the schema
   honours **backward and forward compatibility**: additive-optional evolution
   only (a newer minor MUST parse under an older minor's validator by ignoring
   unknown-optional fields; an older minor MUST remain valid under a newer
   minor). A breaking wire change is a MAJOR bump and a new family — never a
   silent field-meaning change within a family. The join ceremony negotiates
   the family; cross-family contact is a typed refusal with an explicit
   version-mismatch message, never a best-effort parse.
7. **Exchange handshake — concepts and pointers are distinct layers**
   (owner-ratified 2026-07-05, from two live guard catches). A box file
   carries a SELF-CONTAINED concept payload: substance that needs no
   dereference, no commit pins, no moving targets — a SHA appearing in
   exchange material is the symptom of a pointer masquerading as a concept
   (material not yet re-interpreted for the receiver). The paired comms
   event carries the TIME-BOUND layer: provenance pins, sender identity,
   approval references, sequencing, the box path. The exchange lifecycle
   (delivered → acknowledged → integrated or rejected) threads on the comms
   stream via `in_response_to`; the receiver's integration ledger joins
   file ↔ event ↔ execution-time pin. The two host rule families
   (SHA-required in collaboration content; SHA-forbidden in permanent docs)
   are this one layering rule seen from its two sides.

---

## Design Principles

1. **Protocol over hack** — every mechanism here works for any pair of
   Practice repos.
2. **Single home per arrangement, pointer not federation** — one substrate
   owns the arrangement's coordination state; other checkouts point at it.
   No sync, no mirroring, no merge of substrates.
3. **Additive and strict** — schema changes are additive with loud
   validation at every boundary; no compatibility shims for disproven
   shapes.

**Non-Goals** (YAGNI):

- Federating or synchronising collaboration substrates across repos.
- Converging identity-name derivations across the ecosystem.
- Implementing a home repo's changes from oak: each repo disposes of its
  own.
- Cross-machine coordination (unchanged: the substrate is per-machine).

---

## Lifecycle Triggers

> See [Lifecycle Triggers component](../../../plans/templates/components/lifecycle-triggers.md)

Executable repo plan. At execution start: open a claim on the arrangement's
coordination home (repo-qualified per protocol clause 3), update the
`agentic-engineering-enhancements` thread record, and close with
session-handoff + consolidation.

---

## Reviewer Scheduling

- **Pre-execution**: `assumptions-expert` (proportionality; the
  blocking/beneficial classification below), per
  `pre-execution-code-expert-review-per-loop-cycle` a `code-expert` pass on
  each WS1–WS3 diff before landing.
- **Mid-cycle**: `test-expert` and `type-expert` after each RED/GREEN pair;
  `architecture-expert-fred` on the WS2 schema additions (boundary
  discipline); `security-expert` if the env-declared home is judged a trust
  boundary during WS1.
- **Close**: `docs-adr-expert` on the PDR/ADR/skill set; `onboarding-expert`
  on the skill (it is an onboarding path for future cross-Practice agents).

---

## WS0 — Protocol PDR + oak phenotype ADR

Author the six-clause protocol above as a portable practice-core PDR (next
free number — 125 at plan-author time; re-derive at execution) and a short
oak ADR recording the host phenotype (env var name, `resolveCoordinationHome`
as the resolution point, statusline surface). ADR states WHAT; the plan owns
HOW. Acceptance: PDR + ADR land together, cross-referenced from
`agent-collaboration.md` and the `worktree-hygiene` rule; `docs-adr-expert`
review recorded.

## WS1 — Coordination-home env override (TDD)

### Cycle 1.1: `PRACTICE_COORDINATION_HOME` resolution

**Parallel-safety**: parallel-safe (file scope disjoint from WS2/WS3).

**File scope**: `agent-tools/src/collaboration-state/coordination-home.ts`,
`agent-tools/src/collaboration-state/coordination-home.unit.test.ts`.

**Test (Red)**: resolution order — explicit option wins over env; env wins
over git-native; env pointing at a missing path or a directory without a
recognisable substrate throws loudly (message names the env var); env unset
preserves current behaviour byte-for-byte. Env value is injected as a
parameter (no `process.env` reads in product code or tests — ADR-078; the
composition edge reads the environment).

**Product (Green)**: extend `resolveCoordinationHome` options with an
injected environment seam; implement the order + loud validation.

**Acceptance**: new tests pass; full agent-tools suite green; no behaviour
change when the variable is absent.

**Deterministic validation**:

```bash
pnpm --filter @oaknational/agent-tools test -- coordination-home
pnpm test
```

## WS2 — Repo-qualified claims and heartbeats (schema-first, TDD)

### Cycle 2.1: additive `repo_ref` + origin normalisation

**Parallel-safety**: sequenced after WS0 (the PDR fixes the vocabulary).

**File scope**: collaboration-state schema files + their validators,
`claims open`/`heartbeat` option wiring, new
`repo-ref.ts` + unit tests alongside.

**Test (Red)**: origin normalisation (ssh/https/`.git`-suffix forms of the
same remote normalise to one `host/org/repo` shorthand); claims accept an
optional `repo_ref` (`origin`, `branch`) and serialise it; heartbeat branch
accepts the repo-qualified form; `checkout` paths are REJECTED in tracked/
archivable payloads (the `no-machine-local-paths` boundary enforced by the
validator, not by convention).

**Product (Green)**: additive schema bump + validators that recompute (never
just record) the normalised origin.

**Acceptance**: schema validation suite green; a claim written with
`repo_ref` round-trips through `claims list/show`; full suite green.

## WS3 — Statusline shows the join key (TDD)

### Cycle 3.1: `<name> (<prefix>)` render

**Parallel-safety**: parallel-safe.

**File scope**: `agent-tools/src/claude/statusline-identity.ts` (+ its
test); coordinate with the queued statusline plans at execution — if either
has landed first, this cycle lands as an amendment inside their shape, not a
competing one.

**Test (Red)**: identity segment renders name + prefix; missing prefix
renders `unknown` per PDR-027.

**Acceptance**: render test green; visual check in a live session recorded
in the PR; full suite green.

## WS4 — The inter-practice-collaboration skill

Portable `SKILL-CANONICAL.md` (+ `.claude` adapter via the adapter
generator): when to fire (any session whose worktree and coordination home
are in different repos), the join ceremony checklist, foreign-substrate
discipline, home declaration mechanics, alias declaration, and the worked
2026-07-05 first instance. Acceptance: skill validates under
`validate-subagents`/adapter checks; `onboarding-expert` review recorded;
a given Practice repo can transplant it unchanged except for host-phenotype
notes.

## WS6 — Knowledge-flow probe (the proof of value)

Done 2026-07-05: the adoption assessment
[`teaching-bundle-adoption-assessment-2026-07-05.md`](../../../reports/agentic-engineering/teaching-bundle-adoption-assessment-2026-07-05.md)
says what transplants, what needs an oak phenotype and what is declined, and
routes exchanged recomputable plan/team-state doctrine to the plan-estate
surfaces and worker-agent material to the sub-agent estate.

## WS7 — Documentation propagation + quality gates

Cross-reference sweep (`agent-collaboration.md`, `worktree-hygiene`,
frictions register entry for the cross-repo class), then the canonical
aggregate gate:

```bash
pnpm clean && pnpm build && pnpm type-check && pnpm format:root && \
pnpm markdownlint:root && pnpm lint:fix && pnpm test
```

---

## Proof Contract

| Acceptance id | Level | Proof |
|---|---|---|
| ws0-protocol-pdr | non-code | PDR + ADR files exist, cross-referenced; docs-adr-expert verdict recorded |
| ws1-cycle-1-env-override | unit | named vitest file green + full suite green |
| ws2-cycle-1-repo-ref-schema | unit | schema/validator tests green + round-trip via CLI |
| ws3-cycle-1-statusline-prefix | unit + value-proxy | render test green + live-session screenshot in PR |
| ws4-skill | non-code | adapter/validator gates green; onboarding-expert verdict |
| ws6-knowledge-flow-probe | non-code | assessment doc landed, sources cited by path |
| ws7-docs-and-gates | integration | aggregate gate exit 0 |

Completion language (`READY`, `COMPLETE`) is valid only when every id above
is proven.

---

## Risk Assessment

| Risk | Mitigation |
|------|------------|
| Env-declared home points somewhere stale/wrong and coordination silently fragments | WS1 loud validation (existence + substrate shape); never a silent fallback |
| Machine-local checkout paths leak into tracked/archived artefacts | WS2 validator rejects `checkout` in persistable payloads; origin-only in tracked forms |
| Schema drift between repos breaks cross-reads | Clause 4: reads validate and refuse loudly; writes always via home tooling |
| Statusline WS collides with the two queued statusline plans | WS3 coordination note: land inside whichever shape is live at execution |
| Guest writes trip home-estate governance the guest has not read | Join-ceremony first-read step (clause 3); self-report on the home stream when tripped |
| Plan-body drift from live CLI shapes | Re-derive exact option names against the live CLI at each cycle start (plan-body first-principles check) |

## Plan-body first-principles check

Fires at WS2 (do not trust the option/flag names written here — re-derive
against the live CLI) and WS3 (re-derive the statusline file layout against
the landed state of the queued statusline plans).

## Foundation Alignment

> See [Foundation Alignment component](../../../plans/templates/components/foundation-alignment.md)

Strict-and-complete: loud validation at every new boundary (WS1, WS2).
First question applied: the zero-code alternative (always run the
home repo's CLI from its checkout) was weighed and kept as the WRITE-side
discipline (clause 4); the env override exists for the session-native
read/watch/statusline surfaces that cannot cd elsewhere. Schema-first:
WS2 changes begin at the schema and flow outward.

## Dependencies

**Blocking**: none — first cycle can start immediately.

**Beneficial**:

- [`coordination-home-cli-path-defaulting`](./coordination-home-cli-path-defaulting.plan.md)
  — every command it defaults inherits the WS1 override. Minimum shippable
  shape without it: explicit flags keep working; the override reaches only
  the commands already routed through `resolveCoordinationHome`.

## Consolidation

On completion run `/oak-consolidate-docs`; the napkin already carries the
2026-07-05 first-instance lessons for graduation.
