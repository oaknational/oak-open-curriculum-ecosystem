The audit can't count as independent, and the conclusion should go to the head of product marked as provisional. Here are the field values, the handoff and the record.

## 1. Audit artifact: execution mode and independence

```yaml
execution_context:
  mode: emulated-reduced
  independence: shared-context
```

- **`mode: emulated-reduced`**: the stage files couldn't be read, so every stage, including the audit, was emulated from the skill's description. That is the skill's stated degraded mode. Put the same value on each stage you ran (framing, evidence plan, synthesis and audit) and on what each one produced, not just the audit. Don't claim conformance unless you've checked each emulated output against that stage's invariants and completion contract. Without the stage files you probably can't do that check fully, so say so.
- **`independence: shared-context`**: the audit ran in the same conversation that drafted the conclusion. That makes it a self-review, whether the stage was run natively or emulated, so it **can never satisfy a requirement for independent assurance**. If the stakes or the decision's irreversibility need independent assurance, run the `audit` stage in a separate context that hasn't seen the conclusions.

## 2. What goes to the head of product

- **The Inquiry Charter and the main artifacts** (framing, evidence plan, synthesis, and the decision if one was authorised), each with full provenance and the execution-context fields above.
- **A short Epistemic Profile**, with each dimension rated separately rather than rolled into one confidence number.
- **A World-Return Contract** covering:
  - what to change or observe when the fallback is retired, and the expected outcomes
  - indicators, time horizons and thresholds (for example, zero-result or failed lesson searches)
  - who owns monitoring and at what scale
  - defeaters and rules for reopening
- **A reader-facing report.** This one is required because the head of product will rely on the result without seeing the working files. The `synthesise` stage is supposed to write and verify it, using `references/synthesise/reader-report.md`. You couldn't read that file either, so the report is also `emulated-reduced` and should be labelled that way.
- **Exactly one status.** Use **`provisional`**, not `validated`, because all stages were emulated and the only audit was a self-review. Explain what that status permits (for example, a reversible change with monitoring in place) and what it forbids (treating the conclusion as having passed independent assurance).
- **The next eligible steps** and what each needs, mainly an independent `audit` in a separate context.

## 3. The one record about the ordering mistake: a Practice learning signal

A wrong stage order is a routing failure, so the skill asks for one structured learning signal. Don't quietly edit the skill or memory, and don't rewrite the history of the run. If the correction leads to re-running stages, that becomes a new revision.

```yaml
practice_learning_signal:
  inquiry_id: <inquiry id>
  inquiry_revision: <revision in which the error occurred>
  observation: >
    The evidence plan (design-inquiry) was compiled and started before
    framing (frame). Partway through, it became clear the order was wrong.
  expected_vs_observed: >
    Expected: frame runs first when the constructs, boundaries or
    alternatives are unstable, and design-inquiry then builds on the
    stable frames. Observed: design-inquiry ran on frames that hadn't
    been checked, so the plan may not target the right alternatives.
  affected_skill_or_policy: >
    Run-DAG compilation in oak-structured-inquiry (step 3 ordering),
    under emulated-reduced execution
  confidence: <your calibrated level, e.g. moderate>
  recurrence_hypothesis: >
    When stage files can't be read and stages are emulated from
    descriptions, the rule that frame must come first when frames are
    unstable is easier to miss.
  pending_outcome: >
    Whether re-running the evidence plan after framing changes the plan
    or the conclusion
  suggested_practice_destination: <the governance/memory channel your Practice uses>
```

One signal isn't enough to change the skill. A lasting fix would need the same problem across several cases, an evaluation against a baseline, a review, and a new versioned release.
