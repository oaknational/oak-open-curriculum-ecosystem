---
name: oak-structured-inquiry
description: "Run a proportionate Parallax inquiry, whole or one stage: reframe a problem, plan evidence, an experiment or an A/B test, gather and weigh sources, reconcile conflicting evidence, decide under uncertainty, audit a conclusion before reliance, or learn from outcomes. Use when a consequential question is ambiguous, contested or novel. Not for lookups, mechanical changes or settled low-risk work."
metadata:
  owned: "true"
  version: "0.1.0"
  modes: "references/stages/frame.md references/stages/design-inquiry.md references/stages/design-experiment.md references/stages/product-experiment.md references/stages/synthesise.md references/stages/decide.md references/stages/audit.md references/stages/learn.md"
---

<!-- Generated from `.agent/skills/cognition/structured-inquiry/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Orchestrate a Parallax inquiry

Treat Parallax as an epistemic control plane, not as a universal ceremony. Preserve plural views long enough to expose meaningful disagreement, then return conclusions to action and observation.

Read [references/orchestration.md](../../../.agent/skills/cognition/structured-inquiry/references/orchestration.md) when compiling a multi-branch run, resuming an inquiry, or choosing an entry point. Read [references/domain-profiles.md](../../../.agent/skills/cognition/structured-inquiry/references/domain-profiles.md) when selecting or composing investigation, science, software-engineering, or digital-product/service criteria. Read [references/source-evidence.md](../../../.agent/skills/cognition/structured-inquiry/references/source-evidence.md) when a pass gathers evidence from documents, records, datasets, or search results and no execution skill owns that pass. Copy and adapt [assets/inquiry-charter.yaml](../../../.agent/skills/cognition/structured-inquiry/assets/inquiry-charter.yaml) when a durable inquiry artifact is useful.

Populate the artifact envelope rather than leaving placeholders: identify the exact inquiry and artifact revisions, producing skill version, execution mode and independence, input revisions, permissions, identities, assumptions, uncertainty, provenance, validity domain, defeaters, and reopen conditions.

## One stage or the whole inquiry

This skill holds the whole Parallax inquiry and each of its stages. A request for one stage performs that stage alone: read its stage file below and follow it, without running the rest of this workflow. Run the workflow in this file when the request is for an end-to-end inquiry, or when no single stage covers it. Each stage has an identifier, which the references, graphs and artifacts use.

- **`frame`**, [references/stages/frame.md](../../../.agent/skills/cognition/structured-inquiry/references/stages/frame.md). Use this stage when the question, construct, boundary, unit of analysis, causal story, stakeholder perspective, scale, or conceptual decomposition may be wrong or contested. It produces protected alternative Frame Cards, a multidimensional scale map, explicit alternatives, Bridge Claims, and Crosswalk Claims. Invoke directly for requests to reframe a problem, expose hidden assumptions, compare decompositions, or test whether a team is solving the wrong problem. Do not use merely to plan evidence collection for a stable frame, reconcile completed evidence, choose an action, or orchestrate a whole inquiry.
- **`design-inquiry`**, [references/stages/design-inquiry.md](../../../.agent/skills/cognition/structured-inquiry/references/stages/design-inquiry.md). Use this stage to turn one or more reasonably stable questions or frames into a proportionate, auditable evidence-and-method plan. Invoke when deciding what observations, analyses, experiments, qualitative work, software probes, or mixed methods would discriminate alternatives; when planning measurement, sampling, triangulation, sequencing, or protected parallel passes; or when evidence cost and value must be balanced. It may route to the experimental-design stages. Do not use primarily to reframe an unstable problem, execute the methods, reconcile completed reports, choose an action, or run the whole Parallax lifecycle.
- **`design-experiment`**, [references/stages/design-experiment.md](../../../.agent/skills/cognition/structured-inquiry/references/stages/design-experiment.md). Designs, critiques, preregisters, analyses, and learns from prospective experiments across scientific, engineering, policy, operational, and mixed-method contexts. Invoke for experimental design, causal intervention studies, randomisation or controls, estimands, measurement validity, sample size, statistical power or precision, factorial, cluster, sequential, adaptive, quasi-experimental, simulation, or observational design choices. Also invoke when an existing experiment may be biased, underpowered, imprecise, unethical, or misaligned with its decision. Do not invoke for literature review, purely descriptive analysis, or routine product A/B testing, which the `product-experiment` stage covers; compose both for product experiments needing general design depth. Requires Python 3.10+ only for the optional structural validator; use the documented manual validation fallback when Python is unavailable.
- **`product-experiment`**, [references/stages/product-experiment.md](../../../.agent/skills/cognition/structured-inquiry/references/stages/product-experiment.md). Designs, audits, analyses, and learns from controlled experiments for digital products and services, including A/B/n and split tests, feature experiments, holdouts, switchbacks, ramps, and quasi-experiments. Invoke for assignment and exposure, sample-ratio mismatch (SRM), metrics and guardrails, minimum detectable effect, power or precision, peeking or sequential inference, interference, novelty, seasonality, heterogeneity, accessibility, harms, rollout, rollback, and long-term product outcomes. Also invoke before shipping from an experiment result. Do not invoke for ordinary feature delivery, usability research without a causal intervention, descriptive analytics, or offline model evaluation without an assignment/exposure question. Compose with the design-experiment stage for novel, high-stakes, cluster, adaptive, or statistically complex designs. Requires Python 3.10+ only for the optional structural validator; use the documented manual validation fallback when Python is unavailable.
- **`synthesise`**, [references/stages/synthesise.md](../../../.agent/skills/cognition/structured-inquiry/references/stages/synthesise.md). Use this stage when two or more existing claims, evidence streams, method reports, disciplines, scales, or stakeholder interpretations must be reconciled without averaging away disagreement. It maps provenance and dependence, distinguishes contradiction from scope difference, tests Bridge and Crosswalk Claims, searches for defeaters, and produces a Conflict Ledger plus multidimensional Epistemic Profile. Invoke directly when evidence already exists and the question is what it jointly warrants. Do not use primarily to generate frames, design or execute new research, choose an action, or orchestrate the whole inquiry.
- **`decide`**, [references/stages/decide.md](../../../.agent/skills/cognition/structured-inquiry/references/stages/decide.md). Use this stage when an action, commitment, rollout, experiment, deferral, or stop decision must be made from an existing body of evidence or Epistemic Profile under uncertainty. It separates evidence from values and constraints, compares options including reversible probes and no action, tests robustness and distributional effects, records authority, and creates a Decision Record plus World-Return Contract. Do not use primarily to frame the problem, design or execute evidence collection, synthesize unresolved reports, implement the decision, or orchestrate the whole inquiry.
- **`audit`**, [references/stages/audit.md](../../../.agent/skills/cognition/structured-inquiry/references/stages/audit.md). Use this stage to independently challenge an inquiry, experiment, synthesis, plan, architecture, implementation, product decision, or claimed conclusion before consequential reliance. Invoke when assurance, adversarial review, omitted-scale detection, evidence-dependence analysis, bridge validation, defeater search, calibration review, or a pre-commitment challenge is needed. Do not use it as ordinary proofreading, as a substitute for specialist verification, or to label same-context self-review as independent.
- **`learn`**, [references/stages/learn.md](../../../.agent/skills/cognition/structured-inquiry/references/stages/learn.md). Use this stage when outcomes, completed inquiries, experiment results, incident recurrences, evaluation traces, or several related cases are available and the goal is to learn about object conclusions, methods, skill routing, coordination, or the learning process itself. Invoke for retrospectives, calibration reviews, portfolio learning, proposed skill improvements, and outcome-driven reopening. Do not use it to preserve ordinary session state, to rewrite a skill from one anecdote, or when no outcome or performance evidence exists.

When a stage file says to route to another stage, or to the orchestrator, continue in this skill there.

## Invariants

- Preserve `inquiry_id`, `inquiry_revision`, `basis_id`, `scale_region`, `method_pass_id`, and stackable `domain_profiles` on claims and artifacts. Create clearly marked provisional identifiers when starting from incomplete material.
- Treat scale as multidimensional. Distinguish observation, mechanism, intervention, consequence, and monitoring scales where they differ.
- Represent every material cross-scale inference as a **Bridge Claim** with source and target scales, mechanism or transformation, assumptions, evidence, uncertainty, validity domain, and failure conditions.
- Represent every material translation between frames or decompositions as a **Crosswalk Claim**. Permit partial, asymmetric, lossy, or impossible mappings.
- Do not equate parallel model or agent outputs with independent evidence. Record shared prompts, models, sources, anchors, and tools as dependencies.
- Separate empirical support, interpretation, values, constraints, and action commitments.
- Preserve prior revisions. Reopening creates a new revision and does not rewrite causal history.
- Never store durable memory inside this skill. Emit learning signals to the embedding Practice under its memory and governance rules.

## Workflow

### 1. Admit and select depth

Assess uncertainty, stakes, irreversibility, novelty, disagreement, systemic span, evidence availability, and inquiry cost.

- **Decline or route** when a simple answer or a single stage is sufficient.
- **Screening**: classify the question, identify the main uncertainty, and recommend the next capability.
- **Core**: establish a Charter, one serious counterframe, relevant scales, alternatives, evidence checks, challenge, an epistemic conclusion, and world-return conditions.
- **Standard**: use multiple protected frames or methods, explicit bridge and crosswalk claims, structured synthesis, decision separation, and monitoring.
- **Deep**: add genuinely independent passes or audit, stakeholder participation, declared coverage criteria, and stronger replication or verification where warranted.

State the selected depth and why its expected value exceeds its cost. Full activation does not require full-depth execution.

### 2. Declare scope, identity, and scales

Create or recover an Inquiry Charter containing:

- purpose, intended impact, decision owner, affected parties, non-goals, constraints, and authority;
- question and claim types: empirical, causal, formal, interpretive, normative, or design;
- current revision and artifact provenance;
- candidate bases or decompositions;
- temporal, system, population, organisational, causal, intervention, consequence, and monitoring scales that matter;
- evidence and action budgets, stopping conditions, defeaters, and reopening conditions.

If upstream artifacts are absent, initialise the smallest honest Charter from available evidence. Mark missing fields and consequences; never invent prior work.

### 3. Compile and perform a bounded run

Compile the current revision into a run DAG from the reusable cyclic capability graph:

1. Run the `frame` stage when constructs, boundaries, alternatives, bases, or scales are unstable.
2. Run the `design-inquiry` stage to derive an evidence and method plan.
3. Route specialised work to domain or execution skills. Where a pass gathers evidence from sources and no such skill owns it, perform it by the source-evidence procedure, alone or delegated. Keep the outputs as method reports and Evidence Records with provenance and dependencies.
4. Run the `synthesise` stage when more than one material claim, method, or evidence stream must be reconciled.
5. Run the `decide` stage only when an action choice is requested or authorised.
6. Escalate to independent audit when stakes, irreversibility, unresolved conflicts, or source dependence justify it: run the `audit` stage in a separate context, as its stage file describes.

Allow protected branches to run before sharing conclusions when anchoring would undermine useful diversity. Use exhaustive parallelism only relative to an explicit candidate set and coverage criterion.

A stage performed by reading its stage file and following it is a native run of that stage. Use emulation only as an explicit degraded mode, when a stage file cannot be read: mark the capability node and produced artifact `execution_context.mode: emulated-reduced`, and check the emulated output against the stage's declared invariants and completion contract. Do not claim conformance when those checks cannot be completed. A stage run in the orchestrating context shares that context's anchors, sources and competence limits; record `independence: shared-context`. An audit run in the orchestrating context, native or emulated, is always a same-context self-review, recorded `independence: shared-context`; it can never satisfy a requirement for independent assurance. Independent assurance needs the `audit` stage run in a separate context that has not seen the inquiry's conclusions; its stage file says what that context is given and what it is not.

### 4. Challenge the inquiry

Search actively for:

- a plausible frame that changes the answer;
- an omitted scale, stakeholder, or interaction;
- unsupported bridge or crosswalk claims;
- dependent evidence presented as corroboration;
- disconfirming observations and alternative mechanisms;
- proxy, construct, selection, aggregation, and distributional failures;
- a cheaper inquiry or a reversible action that dominates further analysis;
- evidence that the task should be declined, reframed, or reopened.

Do not let the same pass count as independent assurance. Request a separate audit where independence is material.

### 5. Validate and report status

Check artifact identity and provenance, declared coverage, unresolved conflicts, uncertainty calibration, action authority, stopping criteria, and world-return observability.

End with exactly one status: `validated`, `provisional`, `inconclusive`, `insufficient-evidence`, `declined`, `reopened`, or `superseded`. Explain what the status permits and forbids.

### 6. Handoff and return to the world

Produce or update:

- the Inquiry Charter and material frame, evidence, synthesis, and decision artifacts;
- a concise Epistemic Profile rather than a single confidence number where dimensions differ;
- a World-Return Contract specifying intervention or observation, expected outcomes, indicators, time horizons, thresholds, ownership, monitoring scale, defeaters, and reopening rules;
- a reader-facing report where the consumer will rely on the result without these artifacts, written and verified by the `synthesise` stage, `references/synthesise/reader-report.md`;
- the next eligible capabilities and their required inputs.

Do not perform an external action unless the user or embedding environment authorises it.

### 7. Emit a Practice learning signal

When a surprise, correction, routing failure, method failure, or reusable success occurred, emit a structured signal containing inquiry and revision IDs, observation, expected-versus-observed difference, affected skill or policy, confidence, recurrence hypothesis, pending outcome, and suggested Practice destination. Do not silently edit skills or memory. Durable improvement requires cross-case distillation, evaluation against a baseline, review, and a versioned canonical update.
