---
title: Invocation grammar and entry points
skill: structured-inquiry
version: "0.1.0"
status: evaluation-ready
empirical_validation: not-yet-validated
last_updated: "2026-08-02"
licensing: host-repository-governs
---

# Invocation grammar and entry points

## Invocation is part of the method

A skill that cannot be selected reliably cannot improve work. Under progressive disclosure, consuming agents initially see only a skill's name and description. Routing therefore happens twice: the description decides whether the skill is loaded, and the skill's routing section decides which stage, or the whole inquiry, is run.

Invocation has four steps:

1. **Discover:** determine whether Parallax plausibly applies.
2. **Admit:** inspect stakes, uncertainty, novelty, reversibility, disagreement, scale span, and inquiry value.
3. **Compose:** select direct, sequential, parallel, overlay, assurance, or external capabilities.
4. **Return:** emit explicit hand-off, stop, monitor, reopen, or learning conditions.

```mermaid
flowchart LR
    T[Task, artifact, event, or outcome]
    D{Description match?}
    A{Admission adds<br/>expected value?}
    M[Select depth, entry point,<br/>profiles, and capabilities]
    R[Run bounded work]
    O[Stop · hand off · monitor<br/>reopen · learn]
    N[Use another capability<br/>or proceed directly]

    T --> D
    D -->|no| N
    D -->|plausibly| A
    A -->|no| N
    A -->|yes| M --> R --> O
```

False-positive discovery should be cheap: a loaded skill may inspect and decline. False negatives are more dangerous because an unloaded skill cannot report that it was missed; trigger and routing evaluations must detect them.

## Shared invocation contract

The skill, and each stage within it, MUST expose, in natural language and where available machine-readable metadata:

```yaml
use_when:
  - observable task conditions
do_not_use_when:
  - boundary conditions or a better capability
consumes:
  - required artifact types or information
produces:
  - output artifact types
compose_with:
  - compatible stages, profiles, or external capabilities
handoff_when:
  - another capability becomes appropriate
stop_when:
  - sufficient, declined, blocked, or disproportional conditions
reinvoke_when:
  - outcomes, new evidence, conflicts, thresholds, or monitoring events
```

The skill's high-signal `use_when` and its most important exclusions belong in the frontmatter description. Each stage's entry conditions belong in the routing section of `SKILL-CANONICAL.md`, and its full contract near the beginning of its stage file. Portable behaviour MUST NOT depend on custom metadata support.

## Stage routing matrix

| Observable condition | Prefer | Common co-activation | Prefer not to invoke when |
|---|---|---|---|
| End-to-end consequential inquiry; route is unclear | The orchestrator | Any stage selected after admission | Task is a simple lookup, mechanical transformation, or settled implementation |
| Wrong problem, ambiguous construct, hidden boundary, missing stakeholder, alternative decomposition | the `frame` stage | the `audit` stage, domain capabilities | Only wording or presentation needs editing |
| Need evidence for a typed question but intervention is not yet justified or possible | the `design-inquiry` stage | the `frame` stage, external research/analysis | A complete valid inquiry design already exists and only execution is requested |
| Deliberate intervention; estimand, allocation, controls, precision/power, or analysis design needed | the `design-experiment` stage | the `frame` stage, domain/statistical capabilities, the `audit` stage | No meaningful intervention or comparison exists; manipulation is unethical or infeasible |
| Digital product/service exposure, A/B test, feature flag, staged rollout, online quasi-experiment | the `product-experiment` stage | General experiment design, analytics, accessibility, engineering | Request is merely implementation of an already approved protocol |
| Existing heterogeneous results need reconciliation | the `synthesise` stage | the `audit` stage, domain experts | Evidence collection or analysis is still the only requested task |
| Evidence must become a choice, commitment, or reversible action | the `decide` stage | the `synthesise` stage, ethics/safety/domain capabilities | User asks only for analysis and has not authorised action |
| Existing work needs adversarial, assurance, preregistration, or go/no-go review | the `audit` stage | Any stage in protected context | “Audit” merely means proofreading or deterministic validation |
| Outcomes or repeated run evidence are available; method/routing may change | the `learn` stage | Practice memory and governance | No outcome or performance evidence exists beyond a single intuition |

## Entry points

### Orchestration entry

Run the orchestrator, the workflow in the skill's own body, when the route itself is uncertain or a full inquiry lifecycle is requested. It screens, charters, chooses depth, materialises a run plan, and coordinates hand-offs.

### Direct stage entry

Run a single stage when its output is independently useful. Direct entry MUST NOT assume earlier stages ran. The stage must:

1. discover existing artifacts;
2. check minimum inputs and scale/basis context;
3. initialise safe missing state, request it, reduce scope, or decline;
4. identify provenance and limitations of reconstructed context.

### Artifact entry

An existing artifact can be the entry condition:

| Artifact present | Plausible next entries |
|---|---|
| Inquiry Charter | Frame, design inquiry, or audit |
| Frame Set / Scale Map | Design inquiry, design experiment, or audit |
| Inquiry Design | Execute externally, specialise as experiment, or audit |
| Experimental Design | Product specialisation, external execution, or audit |
| Method Reports / Evidence Records | Synthesis or audit |
| Epistemic Profile | Decision or audit |
| Decision Record / World-Return Contract | Monitoring, outcome entry, audit |
| Outcome Event | Learn, reopen, synthesise, or decide |
| Learning Signal portfolio | Learn at L1/L2 or governance review |

### Domain/profile entry

Investigation, science, software engineering, and digital product/service contexts act as stackable profiles. A task can carry several profiles simultaneously. Profiles refine methods, evidence standards, artifacts, and external capability selection; they are not mutually exclusive branches.

### Assurance entry

Invoke the `audit` stage against an existing artifact set or live run. Declare whether the audit context is independent, protected-but-correlated, or same-context self-review.

### Outcome entry

When observed consequences arrive, locate the World-Return Contract and enter the `learn` stage. Compare outcome, prediction, threshold, timescale, distribution, and side effects. An outcome may also trigger reopening before portfolio learning.

### Reopening entry

Reopen on a declared defeater, monitoring threshold, surprise, material harm, invalidated bridge, changed environment, new stakeholder evidence, or unsupported assumption. Create a new inquiry revision and preserve the prior run.

### Portfolio entry

Invoke the `learn` stage over multiple completed inquiries to assess method selection, routing precision, depth proportionality, domain performance, and learning-policy effectiveness. A portfolio conclusion requires diversity and dependence analysis; a count of similar runs is not automatically strong evidence.

## Guarded composition relationships

Edges are typed rather than reduced to “calls”:

- `requires`: an artifact or precondition is mandatory;
- `enables`: work makes another capability applicable but not obligatory;
- `alternative-to`: competing procedure or decomposition;
- `complements`: protected parallel or composite work;
- `specialises`: applies a general design to a domain;
- `overlays`: modifies criteria without establishing sequence;
- `audits`: challenges inputs, method, or output;
- `inhibits`: a finding makes another capability inappropriate;
- `escalates-to`: stakes or unresolved risk justify more expensive work;
- `reopens`: creates a new revision from an earlier stage;
- `updates-policy-for`: learning proposes future routing or method change.

```mermaid
flowchart TB
    F[frame]
    Q[design-inquiry]
    E[design-experiment]
    P[product-experiment]
    S[synthesise]
    A[audit]
    L[learn]

    F -->|enables| Q
    Q -->|specialised by intervention| E
    E -->|specialised/overlaid for digital systems| P
    Q -->|evidence outputs enable| S
    E -->|evidence outputs enable| S
    P -->|evidence outputs enable| S
    A -. audits .-> F
    A -. audits .-> Q
    A -. audits .-> E
    A -. audits .-> P
    A -. audits .-> S
    S -->|may reopen| F
    S -->|may reopen| Q
    L -->|updates policy for future runs| F
    L -->|updates policy for future runs| Q
```

## Invocation priority and conflict resolution

When several stages' entry conditions match:

1. Honour an explicit user request unless unsafe or impossible.
2. Prefer the narrowest stage that completely covers the requested result.
3. Use the orchestrator when routing or lifecycle coordination is itself part of the problem.
4. Co-activate stages only where their contracts add distinct value.
5. Preserve user scope: analysis does not authorise implementation; experiment design does not authorise participant exposure.
6. If two stages prescribe incompatible actions, record the conflict, follow the stricter safety/permission constraint, and seek resolution.
7. Do not read every stage file defensively; progressive disclosure is part of correctness.

## Invocation evaluation

Routing must be evaluated against:

- true-positive and false-positive activation;
- false negatives;
- confusion between stages;
- appropriate co-activation;
- correct direct versus orchestration entry;
- correct decline/delegation;
- correct depth;
- action-scope preservation;
- cost and latency relative to outcome gain;
- cross-agent and cross-client robustness.

Descriptions are trained on one query set and validated on held-out, naturally phrased cases. Near-boundary cases are more informative than obvious keyword matches.
