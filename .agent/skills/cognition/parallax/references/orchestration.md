# Orchestration and entry-point reference

Use this reference when selecting a starting point, compiling a run, or reopening an inquiry.

## Entry points

| Available state | Enter through | Minimum safe behaviour |
|---|---|---|
| Only a consequential or ambiguous request | The orchestrator | Admit, select depth, create a provisional Charter |
| Contested question or suspected wrong frame | the `frame` stage | Produce alternative Frame Cards and scale map |
| A source-based question needing a cited answer | The orchestrator | Select depth, activate the Investigation profile, gather by `references/source-evidence.md`, synthesise, and deliver a verified reader-facing report |
| A stable question needing an investigation plan | the `design-inquiry` stage | Produce an Evidence and Method Plan |
| Several existing evidence or method reports | the `synthesise` stage | Produce conflicts, dependencies, defeaters, and an Epistemic Profile |
| A decision is required from existing evidence | the `decide` stage | Separate evidence from values; produce decision and world-return artifacts |
| A completed or proposed inquiry needs challenge | the `audit` stage | Audit independently and identify reopening conditions |
| Outcomes or repeated cases are available | the `learn` stage | Analyse performance and propose governed improvements |

No entry point may pretend its upstream artifacts exist. Initialise missing context, operate in a labelled reduced mode, or decline.

## Reusable capability graph and materialised run

```mermaid
flowchart TD
    Q[Task or existing artifact] --> A{Admission and depth}
    A -->|narrow task| N[Direct stage entry]
    A -->|screening| SC[Question and routing note]
    A -->|core / standard / deep| C[Inquiry Charter]
    C --> F[Frame set and scale graph]
    F --> D[Evidence and method plan]
    D --> P1[Protected pass A]
    D --> P2[Protected pass B]
    D --> PX[Domain execution capabilities]
    P1 --> S[Synthesis]
    P2 --> S
    PX --> S
    S --> X{Action authorised?}
    X -->|no| W[Observation contract]
    X -->|yes| DEC[Decision and intervention]
    DEC --> W[World-Return Contract]
    W --> O[Observed outcomes]
    O --> R{Defeater or threshold?}
    R -->|yes| V2[Create next revision DAG]
    R -->|no| L[Practice learning signal]
    V2 --> A
    L --> A
    AU[Independent audit] -. audits .-> C
    AU -. audits .-> D
    AU -. audits .-> S
    AU -. audits .-> DEC
```

A single inquiry revision should normally be a DAG. Reopening creates a new revision; the reusable capability graph and long-term learning network are intentionally cyclic.

## Guarded edge types

- `requires`: target cannot operate honestly without the artifact.
- `enables`: source makes target eligible but not mandatory.
- `complements`: protected or concurrent passes add distinct warrant.
- `alternative-to`: choose one or compare explicitly.
- `specialises`: domain capability adapts a general procedure.
- `audits`: separate context challenges another capability or artifact.
- `inhibits`: a finding makes an action or method inappropriate.
- `escalates-to`: stakes or defects justify deeper work.
- `reopens`: an outcome invalidates closure and creates a new revision.
- `updates-policy-for`: cross-case learning proposes a routing or method change.

## Depth compilation rules

Compile only the nodes needed to cover the declared critical functions. A function may be covered by one method or several complementary methods. Record deliberate omissions and their risk. Prefer a reversible probe over expensive analysis when it can resolve the material uncertainty safely.

## Emulation fallback

Running a stage from its stage file is preferred, and is a native run of that stage. If a stage file cannot be read, mark the capability and its artifacts `emulated-reduced`, and validate required invariants, inputs, outputs, status, permissions, and handoff conditions. If that cannot be done, report non-conformance rather than presenting the emulation as the stage's completed work.

Emulation shares the orchestrator's context, anchors, sources, and competence limits, and so does any stage run in the orchestrating context. An audit run there, native or emulated, is therefore a same-context self-review, recorded `independence: shared-context`; it never fulfils an independent-audit requirement.
