---
title: Meta-learning about agent skill design
skill: structured-inquiry
version: "0.1.0"
status: evaluation-ready
empirical_validation: not-yet-validated
last_updated: "2026-08-02"
licensing: host-repository-governs
---

# Meta-learning about agent skill design

This document captures transferable lessons produced while translating the Parallax theory into a working agent skill. These are design hypotheses at v0.1.0; they require evaluation like the skill itself.

## 1. Invocation is an interface, not decoration

Because consuming agents initially see only a name and a description, the description is the first routing surface, and the skill's routing section is the second. Skill quality includes whether it is invoked, rejected, combined, or deferred correctly—not merely what happens after loading.

**Design consequence:** author the description to cover every stage's entry conditions, and the routing section with it; evaluate false negatives, confusion between stages, and co-activation on held-out prompts.

## 2. One doorway and many entrances can coexist

A method benefits from one memorable name, but requiring every task to run the whole of it adds ceremony and hides independently useful capabilities.

**Design consequence:** provide one skill whose stages can each be entered directly. A request for one stage runs that stage alone, and every stage reconstructs, requests, reduces, or declines missing state.

## 3. Packaging and runtime topology are different

Agent Skills discovery is flat. A runtime may be cyclic, guarded, parallel, and recursive. Encoding a deep hierarchy into portable assumptions would make the skill client-dependent. How many skills the method is packaged as is a separate question from how its stages relate at run time.

**Design consequence:** package one skill with a flat set of stages; express composition through artifacts and guarded semantics; let capable hosts compile run DAGs.

## 4. A capability network generates DAGs; it is not a DAG

Reusable inquiry legitimately cycles through reframing, redesign, audit, outcomes, and learning. One revision still needs bounded, auditable execution.

**Design consequence:** maintain a cyclic capability/state model, materialise an acyclic run per revision, and preserve append-only provenance.

## 5. Divide by invocation and artifact contracts, not “thinking” and “doing”

Doing contains epistemic judgement; thinking disconnected from intervention breaks world return. A cognitive-layer split creates generic ritual stages and leaky execution stages.

**Design consequence:** a viable stage has a recognisable trigger, coherent transformation, typed output, validation loop, and useful independent result.

## 6. Shared artifacts are a portable composition protocol

Hard-coded calls between stages assume orchestration features the standard does not define. Hidden prompt state undermines resumption and audit.

**Design consequence:** stages consume and produce versioned artifacts with provenance, scale, basis, dependence, status, and hand-off contracts.

## 7. Progressive disclosure is epistemic control

Context is not free. Loading every tradition, domain, edge case, and procedure can reduce judgement and increase ritual compliance.

**Design consequence:** keep the skill's body and each stage file operational and concise; read a stage file only when that stage is run, and load focused references when an observable condition applies. Move reusable deterministic work into scripts and templates.

## 8. Seams should be provisional and evidence-driven

One undivided procedure overloads context; many small skills compete for selection and can give conflicting instructions. Abstract elegance cannot determine the optimum boundary. The first packaging was nine separate skills. Run once on the same 71 requests, the nine were loaded on 41 and the single skill on 39, so separate discovery bought no measurable gain in selection, and the seams are now stages of one skill: each still read only when needed, none competing for selection.

**Design consequence:** begin with coherent hypothesised seams, then split or merge based on trigger confusion, repeated independent use, context cost, and output-quality evaluation.

## 9. Local critique and independent audit are distinct products

Self-critique is cheap and mandatory but shares blind spots with the work. Naming it “independent” creates false assurance.

**Design consequence:** every stage contains a reflexive envelope; assurance is a stage that can be run in a separate context, with explicit dependence labels.

## 10. Parallel agents do not imply independent evidence

Multiple outputs may share model family, prompt, sources, tools, framing, and anchors. Counting them as votes launders dependence.

**Design consequence:** record method-pass provenance and dependency; use protected passes where useful; synthesise based on evidence and error structure, not majority.

## 11. Multi-scale meaning must live in the data contract

Putting “consider multiple scales” in a theoretical document is too weak. It is easy for downstream stages to erase.

**Design consequence:** carry scale-region identifiers through artifacts; require Bridge Claims for material transport; add metamorphic scale tests.

## 12. Domain capabilities are often overlays, not children

A digital product experiment may also be a scientific, software, organisational, and public-service inquiry. A tree forces false exclusivity.

**Design consequence:** use stackable profiles and specialisation edges. The product experiment stage can co-activate with general experimental design and external domain capabilities.

## 13. A skill should own central methodological seams, not all expertise

Experiment design is central to Parallax's world-return contract and has a stable trigger. Advanced statistics, regulated protocols, platform instrumentation, and domain theory remain deeper specialties.

**Design consequence:** the stages own alignment and inquiry contracts; explicitly hand off execution and specialist review without losing provenance.

## 14. Memory is an embedding-environment concern

Skills that retain private lessons become non-portable, unauditable, and prone to turning anecdotes into doctrine. Yet skills still need to improve.

**Design consequence:** stages emit bounded Learning Signals; the Practice captures, distils, evaluates, approves, versions, and regenerates.

## 15. Self-improvement must include the update policy

Changing a skill after a failure is L1 learning. Testing whether that change process improves later object-level outcomes is L2 learning.

**Design consequence:** version improvement proposals, compare baselines, preserve regressions, and observe later world-return performance. Do not close the loop at “skill updated.”

## 16. Evals belong at trigger, stage and cross-stage scales

A behaviour case cannot detect that the skill failed to load. A single stage's case cannot fully test telling stages apart or composing several.

**Design consequence:** keep trigger cases for the skill's description, behaviour cases for each stage, and cross-stage suites for routing, composition, cross-domain work, reopening, and recursive learning; keep generated results apart from the authored cases.

## 17. Diagrams should project authoritative semantics

Hand-authored diagrams drift and may imply unsupported edges. Yet different graph projections are genuinely useful.

**Design consequence:** keep machine-readable manifests as authoritative wiring where practical; document projection semantics; generate or validate Mermaid from manifests when host tooling permits.

## 18. Admission and graceful decline are core behaviours

A broadly useful reasoning skill can trigger on almost everything and make routine work expensive. False-positive loading need not become full execution.

**Design consequence:** separate discovery from admission; let a loaded skill select screening, a single stage, another capability, or decline.

## 19. Depth is a metareasoning budget

Deeper inquiry can improve error detection but also adds cost, delay, correlated output, and opportunities for process theatre.

**Design consequence:** choose depth from stakes, uncertainty, irreversibility, novelty, disagreement, scale span, and expected value of information. Evaluate quality/cost curves rather than maximising procedure count.

## 20. Correct refusal and incompleteness are first-class outputs

Agents are often rewarded for producing an answer, experiment, or decision even when evidence, authority, or identifiability is absent.

**Design consequence:** explicitly support `declined`, `inconclusive`, and `insufficient-evidence`; include them in evals; state what would make progress possible.

## 21. Conceptually correct prose can still produce a non-working skill

Clean-context integration testing exposed cases where instructions said the right thing but templates, validators, or hand-offs encoded different semantics.

**Design consequence:** validate the whole contract chain—prose → artifact/template → validator → consumer/handoff → outcome. Do not validate files independently and infer system coherence.

## 22. Epistemic status and operational lifecycle must be separate

`validated` and `inconclusive` describe warrant; `draft`, `ready-to-run`, and `completed` describe progress. Combining them creates nonsense such as treating a completed experiment as a validated claim.

**Design consequence:** use a common epistemic `status` plus an orthogonal optional `lifecycle_state`; test their combinations and consumer behaviour.

## 23. Parseable placeholders must never count as ready

A well-shaped template full of empty strings or `TODO` sentinels may pass superficial schema checks while containing no executable contract.

**Design consequence:** readiness validators reject unresolved placeholders and semantically empty required fields. Report structural validity, lifecycle readiness, and epistemic status separately.

## 24. Specialised overlays require field authority

The general and product experiment stages can otherwise duplicate estimands, design families, power assumptions, and analysis rules with no way to know which controls.

**Design consequence:** a typed overlay references a precise base revision and supplies a field-authority crosswalk for base-authoritative, overlay-authoritative, derived, and overridden fields. Overrides retain provenance and rationale.

## 25. Cross-stage contract evals catch defects a stage's own cases miss

One stage's cases can pass while producers and consumers disagree, two stages duplicate authority, or plural domain/profile fields collapse at a hand-off.

**Design consequence:** maintain cross-stage contract-compatibility cases alongside routing and composition suites. Exercise real assets and validators in clean contexts before claiming integration works.

## 26. A shared semantic envelope is not automatically a shared wire schema

Artifacts can carry the same required concepts while nested representations differ by type. Treating matching top-level names as field-for-field interchange hides migration work and can silently broaden permissions or validity.

**Design consequence:** distinguish semantic compatibility, structural compatibility, and machine interchange. Dispatch by `schema_version`; test exact producer-consumer mappings; make transformations explicit and provenance-preserving; standardise nested conventions only through a versioned, evaluated change.

## Meta-learning loop for skill design

```mermaid
flowchart LR
    H[Stage-boundary and invocation hypothesis]
    B[Canonical skill and stages + their cases]
    C[Cross-stage composition + held-out evals]
    R[Real tasks, costs, outcomes]
    S[Practice Learning Signals]
    P[Minimal improvement proposal]
    V[Baseline, regression and world-return validation]
    N[New version or rejected hypothesis]

    H --> B --> C --> R --> S --> P --> V --> N
    N --> H
```

The final arrow means the next design hypothesis is informed by evidence. Operationally, each step creates versioned artifacts; the history remains auditable.

## Questions deliberately left empirical

- Should the `design-inquiry` stage and general experiment design remain separate after real use?
- Does routine product experimentation benefit from reading the general design stage, and at what complexity threshold?
- Which description wording generalises across agent families without excessive activation?
- Which artifact fields are essential at core depth and which create ceremony?
- How much protected parallelism produces genuinely differentiated information?
- Which scale dimensions recur enough to standardise and which must remain task-specific?
- When does independent audit improve decisions enough to justify its cost?
- Do L1/L2 improvements survive changes of model, host, domain, and team?

These are not missing theory. They are explicit targets for the skill's own world-return process.
