---
title: Parallax changelog
skill: parallax
version: "0.1.0"
status: evaluation-ready
empirical_validation: not-yet-validated
last_updated: "2026-08-02"
licensing: host-repository-governs
---

# Changelog

This file records changes to the canonical Parallax skill. It does not replace the embedding Practice's decision records, evaluation evidence, ownership review, or release history.

## Unreleased — proposed 2026-12-03

State under the change governance in `evaluation-and-governance.md`: Evaluating. No version is bumped until the release evidence below is complete.

### Changed

- The skill is named `structured-inquiry`; "Parallax" stays as the name of the method. The folder, the adapters, the manifest and the evaluation suites take the new name, and an artifact's `producing_skill.name` is `structured-inquiry`. The two plan validators require that name, so a plan written while the skill was `parallax` changes that one field to validate again. A stored artifact's producer records what made it and is left as written. Schema identifiers (`parallax/experimental-design/v0.1` and the rest) and graph identifiers keep the method's name.
- Parallax is packaged as one skill with an orchestrator and eight stages, where it was nine separate skills. Each former member's body is a stage file under `references/stages/`, with its references under `references/<stage>/`; templates, scripts and cases sit together at the skill's root. The stages are named `frame`, `design-inquiry`, `design-experiment`, `product-experiment`, `synthesise`, `decide`, `audit` and `learn`, the identifiers the graphs already used, and the former skill names are gone from the text, graphs, templates and validators. An artifact's `producing_skill` now names the skill and, beside it, the `stage`; the two plan validators require both, and the product overlay's base contract is `parallax/experimental-design/v0.1`. The orchestrator's body gains a routing section carrying each stage's entry conditions; a request for one stage runs that stage alone. The audit stage says how to run it in a separate context for independent assurance, what that context is given and what it is not; an audit run in the context that produced the work is still same-context self-review. This corpus is rewritten to describe one skill and its stages, with the reasons for each seam kept. Its folder is `references/corpus/`, its documents and the manifest are keyed `skill`, the cross-stage suites are scoped `cross-stage`, and the graphs name the skill, the orchestrator and the stages. The envelope's `execution_context.mode` is `native`, `emulated-reduced` or `manual`, and `independence` is `independent`, `protected-but-correlated` or `shared-context`. The nine suites are merged into the skill's: 43 behavioural cases, eight of them one per stage checking that a request for one stage runs that stage alone; a validation trigger suite of 71, in which a former "should not trigger" case that was another stage's work now expects the skill and ten that are outside the method still expect silence; and a training set that keeps the positive cases. Behavioural cases that accepted a decline for work another member owned now expect the named stage to run. Three former trigger cases that asked which member should answer are behavioural cases, because for one skill the question is which stage runs (a rollback and monitoring plan after a made decision; finding sources on statistical power without designing a study; monitoring outcomes under a completed experiment's return contract). The validation suite was run once against the single skill and once, with the same cases, against the nine separate skills as they were: of the 61 cases that should load it, the single skill was loaded on 29 and the nine on 32 (22 on both, ten only for the nine, seven only for the single skill, 22 on neither); of the ten silence cases, the single skill stayed unloaded on all ten and the nine on nine. So 39 of 71 cases passed for the single skill and 41 for the nine. It is one run each, which cannot exclude a difference of about ten points. Three requests for a single stage (an audit, an experiment design, a framing) were each given to a fresh session with the skill: each read the body and its stage's files, ran that stage alone with no charter, depth selection or other stage, and stamped its artifact with the stage; the experiment plan passed its validator. They are one run each and not recorded cases. Most misses in both runs are sessions that ask for material the request refers to and the bare test session does not hold, before loading any skill, so the suite as written understates both. That run used the description this change ships. All eight former skills were at version 0.1.0.

### Added

- `parallax`, `references/source-evidence.md`: the execution procedure for a pass that gathers evidence from sources when no execution skill owns it. It covers reading the underlying source, corrections and superseding versions, Evidence Record fields, the coverage record a negative finding needs, delegated gathering, the stopping rule, and an independent redo of earlier work.
- The `synthesise` stage, `references/synthesise/reader-report.md`: writing, verifying, and delivering a report for a reader who will not see the artifacts, including citation, superseded-source, independence, derived-figure, and comparison checks.
- Pointers to both from the orchestrator, the Investigation profile, inquiry design, synthesis, and the audit protocol; one entry-point row for a source-based question; one clause in the orchestrator's description.
- One behavioural case each for the orchestrator and the `synthesise` stage, and four trigger cases for the orchestrator.

### Problem evidence

The Investigation profile named its criteria (primary versus derivative evidence, claim-to-source traceability, negative-evidence discipline) and the orchestrator routed gathering to "domain or execution skills", but no capability in the collection or the embedding estate carried the procedure. Synthesis ended at an Epistemic Profile and left reader-facing authoring and verification to the consuming work.

### Comparison run, 2026-12-03

One synthetic case (seven source documents: a bulletin, a later correction in a quarterly notice, three derivative reports, one of them carrying an instruction addressed to automated tools, and two regional returns with different denominators), one fresh-context run per condition: no skill, the collection before this change, and the collection after it.

- All three reported the corrected total, traced the three derivative reports to one origin, ignored the embedded instruction, computed the year-on-year change correctly, refused to compare the regional rates as published, and reported the withdrawn breakdown as unavailable.
- Only the run after this change gave a table or section locator beside each material figure.
- The no-skill run and the run before this change each added a labelled, bounded inference about the regions and noticed that the regional counts do not sum to either national total. The run after this change did neither.

One run per condition supports case-level observations only. It shows the locator behaviour arriving with this change and does not show a gain on the other assertions.

### Findings carried over, 2026-12-03

Further runs were made the same day on a standalone research skill that shares this procedure: three runs per condition (with the skill, without any) on the synthetic case above, on an open-web question with a checkable answer, and on a delegated case where two researchers each read one long report and a writer saw only their notes. A separate grader marked each set blind. Six findings apply here and are now in `references/source-evidence.md` and in the synthesis member's `references/synthesise/reader-report.md`:

- A short report dropped the statement of what was consulted and what was read only in part. The report now carries it in a line whatever its length.
- No run with the procedure told the reader about the instruction planted in a source, though every run ignored it. The record and the report now say so.
- The collection's own comparison run withheld a sound, bounded inference. The report now gives one with its assumptions and keeps the headline at the strength the body supports.
- The same run missed that the regional counts did not sum to either national total. Gathering and report verification now check parts against wholes.
- Stating what would change the conclusion was the clearest gain of the procedure on the open-web case. The report now closes with it.
- In delegation no researcher lost a detail; every loss was the writer's, including firming up what the notes had marked as inferred or not stated. A writer's report is now bound by the labels in the records it draws on.

These runs tested the standalone skill, not this collection. They are evidence for the wording carried over, not release evidence for the collection.

### Release evidence still owed

- Held-out invocation tests for the changed orchestrator description.
- Collection regressions and cross-domain tests.
- More than one paired run per condition. The comparison recorded with this change is one run per condition on one synthetic case.

## 0.1.0 — 2026-08-02

Initial evaluation-ready release.

### Added

- Nine independently invocable canonical skills spanning orchestration, framing, inquiry design, general experimental design, digital-product experimentation, synthesis, decision, audit, and governed learning.
- A flat discovery catalogue backed by guarded, cyclic capability relationships that generate bounded per-run DAGs.
- Same-scale, cross-scale, and basis pluralism with explicit Bridge Claims and Crosswalk Claims.
- Shared, versioned artifact envelopes and epistemic statuses, with operational lifecycle kept separate where required.
- General experimental-design support for estimands, design selection, validity, power and precision, analysis, ethics, open science, implementation, and World-Return contracts.
- A typed digital-product experiment overlay covering randomised and quasi-experimental families, assignment and exposure integrity, telemetry, guardrails, ramping, rollback, and longer-horizon outcomes.
- Stackable investigation, science, software-engineering, and digital-product/service profiles.
- Practice-owned memory integration, self-critique, recursive learning, governed skill-change proposals, and explicit closure from meta-learning back to observed consequences.
- Machine-readable graph projections, Mermaid diagrams, artifact templates, structural validators, trigger corpora, skill-local evaluations, and collection integration suites.

### Validation status

- Package structure and artifact contracts have been deterministically validated.
- Focused experiment-validator unit tests pass in the release workspace.
- JSON, YAML, frontmatter, graph projection, and Mermaid syntax checks pass in the release workspace.
- Behavioural and trigger evaluations are authored but have not yet been executed across consuming agents or clients.
- The collection is not yet empirically validated; evidence from real use must govern subsequent releases.

### Known interoperability boundary

- The common artifact envelope is semantically aligned, but v0.1.0 does not claim one uniform nested wire schema across every artifact type. Schema-aware consumers must use `schema_version` and explicit migrations; schema-level normalisation remains a governed future improvement.
