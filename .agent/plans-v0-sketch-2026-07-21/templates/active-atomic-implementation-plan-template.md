---
name: "[Phase Name] - Atomic Execution"
overview: >
  [One-line execution summary with deterministic outcomes.]
todos:
  - id: cycle-1
    content: >
      Cycle 1: [failing test/check] + [minimal implementation].
      One commit. Tree green at end.
    status: pending
  - id: cycle-2
    content: >
      Cycle 2: [next failing test/check] + [minimal implementation].
      One commit. Tree green at end.
    status: pending
  - id: phase-kickoff
    content: "Prepare baseline and execution order."
    status: pending
  - id: phase-evidence
    content: "[Capture evidence artefact(s) for non-trivial claims.]"
    status: pending
  - id: phase-doc-sync
    content: "Update documentation sync log with required canonical docs impact."
    status: pending
isProject: false
---

# [Phase Name] - Atomic Execution

## Source Strategy

- [roadmap.md] (`../roadmap.md`)
- [[strategic-source].plan.md] (`../[strategic-source].plan.md`)
- [[research-source].research.md] (`../[research-source].research.md`)

## Preflight

Before any non-planning edits:

1. Re-read:
   - `.agent/directives/principles.md`
   - `.agent/directives/testing-strategy.md`
   - `.agent/directives/schema-first-execution.md`
2. **Build-vs-Buy attestation** (REQUIRED if this plan integrates a
   third-party vendor). State vendor, list first-party integrations
   evaluated (plugins, SDKs, managed flows, official Actions), and
   name why bespoke was chosen OR which first-party option was
   adopted. Sunk-cost reasoning is not a valid answer. See
   `feature-workstream-template.md` §Build-vs-Buy Attestation for the
   canonical prose. `assumptions-expert` must run against this
   attestation before the plan is marked READY FOR EXECUTION.
3. **Reviewer phase-alignment**: plan-phase reviewers fire
   PRE-execution (`assumptions-expert`, plus a vendor specialist only
   for vendor-touching plans); mid-cycle reviewers (`test-expert`,
   `type-expert`, architecture family, `code-expert`) fire DURING;
   close reviewers
   (`docs-adr-expert`, `onboarding-expert`,
   `release-readiness-expert`) fire POST. Scheduling all reviewers
   at close is a phase-misalignment anti-pattern.
4. **Lifecycle triggers**: apply
   [`lifecycle-triggers.md`](../../plans/templates/components/lifecycle-triggers.md). Record
   the work shape, consult active claims / log / decision threads,
   register active areas before edits, and close own claims at
   session-handoff.
5. Capture baseline signal:

```bash
[deterministic baseline command]
```

6. Prepare evidence artefact:

```bash
cp .agent/plans/[collection]/evidence-bundle.template.md \
  .agent/plans/[collection]/evidence/$(date +%F)-[phase-slug]-run-001.evidence.md
```

## Atomic Cycles and Tasks

### Cycle 1: [Cycle Name]

**Parallel-safety**: [parallel-safe with evidence | sequenced after `<cycle-id>`]

**Starting state**: [branch HEAD at dispatch | after `<cycle-id>` lands]

**File scope**:

- `[test-or-check-file]`
- `[product-file]`

**Failing test or check**:

- [File and assertion/check shape]

**Minimal implementation**:

- [Product change that greens the test/check]

**Acceptance criteria**:

1. [Outcome-based criterion]
2. [Quality or documentation criterion]

**Deterministic validation**:

```bash
[command]
# Expected: [exit 0 and expected output]
```

### Cycle 2: [Cycle Name]

[Repeat the cycle shape above for each product-code landing.]

### Task: [Verification, Evidence, or Documentation Task]

- Output: [Expected artefact(s)]
- Acceptance criteria:
  - [Outcome-based criterion]
- Deterministic validation:
  - `[command]`

### Step-Level Decomposition (When Needed)

For tasks where the implementation approach is known, decompose into
executable micro-steps. Each step is one action (2–5 minutes). This
is optional for simple tasks but expected for complex or multi-file
changes.

```markdown
#### Steps for Task N

1. **Write the failing test**
   - File: `[exact/path/to/test.ts]`
   - What it asserts: [behaviour]

2. **Run test to verify it fails**
   - Run: `[exact command]`
   - Expected: FAIL with "[reason]"

3. **Write minimal implementation**
   - File: `[exact/path/to/file.ts]`
   - Changes: [specific changes]

4. **Run test to verify it passes**
   - Run: `[exact command]`
   - Expected: PASS

5. **Run quality gates**
   - Run: `pnpm type-check && pnpm lint && pnpm test`
   - Expected: exit 0

6. **Commit**
   - Use the commit skill and commit queue. Stage and commit only the
     explicit pathspecs for this task; do not use wildcard staging.
```

When the approach is known (e.g., from a deep review or prior phase),
include before/after code sketches:

```markdown
**Current** (`path/to/file.ts:42`):
// problematic code

**Target**:
// desired code
```

### Blocked Protocol

If any validation command fails or produces unexpected output during
task execution:

1. **Stop** — do not proceed to the next step or task
2. **Document** the failure: command, actual output, expected output
3. **Present** the failure to the project owner before continuing
4. **Do not guess** a workaround — ask for clarification

This applies equally to AI agents and human implementers.

### Fresh Sub-Agent Guidance

For phases with 3+ independent workspace-scoped tasks, consider
dispatching a fresh sub-agent per task. Benefits:

- No context pollution between tasks
- Enables parallelism for independent workspaces
- Each agent gets full attention on one task

Provide each sub-agent with: the specific task text, the canonical
pattern to follow, the deterministic validation commands, and the
blocked protocol above.

### Task 3: Documentation Synchronisation

- Output:
  - Phase entry updated in the collection's documentation-sync-log (`.agent/memory/operational/documentation-sync-logs/[collection].md`)
  - required canonical docs updated or explicitly marked no-change with rationale
  - consolidation review completed using `oak-graduate`
- Acceptance criteria:
  - Documentation update or no-change rationale is recorded for every
    required canonical surface.
  - Consolidation review has run or is explicitly referenced with evidence.
- Deterministic validation:

  ```bash
  rg -n "## <phase>|Status:|Consolidation review" \
    .agent/memory/operational/documentation-sync-logs/[collection].md
  rg -n "ADR-119 update or rationale|ADR-124 update or rationale" \
    .agent/memory/operational/documentation-sync-logs/[collection].md
  rg -n "practice.md update or rationale" \
    .agent/memory/operational/documentation-sync-logs/[collection].md
  test -f docs/architecture/architectural-decisions/119-agentic-engineering-practice.md
  test -f docs/architecture/architectural-decisions/124-practice-propagation-model.md
  test -f .agent/practice-core/practice.md
  ```

## Evidence and Claims

> See [Evidence and Claims component](../../plans/templates/components/evidence-and-claims.md)

- Every non-trivial claim in this phase must map to evidence IDs in the phase
  evidence bundle.

## Foundation Alignment

> See [Foundation Alignment component](../../plans/templates/components/foundation-alignment.md)

## Consolidation

After all work is complete and quality gates pass, run `/oak-graduate`
to graduate settled content, extract reusable patterns, rotate the napkin,
manage fitness, and update the practice exchange.

## Done When

1. All atomic tasks complete with deterministic validation output.
2. Evidence bundle exists and covers non-trivial claims.
3. Documentation sync entry is complete for this phase.
4. No blocked-protocol items remain unresolved (all failures presented to owner and addressed).
5. Consolidation has been run.
