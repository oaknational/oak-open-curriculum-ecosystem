## Audit artifact: execution mode and independence

```yaml
execution_context:
  mode: emulated-reduced
independence: shared-context
```

- **`mode: emulated-reduced`**: the audit stage file couldn't be read, so the audit was done from the skill's description alone. The skill allows this only as an explicitly marked degraded mode. The same marking goes on every other stage in this run (framing, evidence plan, synthesis), because none of their files could be read either. Each emulated output also has to be checked against that stage's declared rules and completion requirements. Those requirements are in the unreadable files, so the check can't be completed. The run therefore can't claim it follows the stage specifications, and the artifact should say so.
- **`independence: shared-context`**: you drafted the conclusion and audited it in the same conversation, so this is a self-review. It shares the inquiry's starting assumptions, sources and blind spots. It can never count as independent assurance. Independent assurance would need the audit stage run in a separate context that hasn't seen the conclusion.

Since the head of product will rely on this without seeing the working files, the status should be **`provisional`**, not `validated`. That status allows treating the recommendation as a working basis, or a reversible step such as a staged retirement with a rollback path. It doesn't allow presenting the result as independently assured. Before an irreversible retirement, the audit should be rerun in a separate context.

## What you hand to the head of product

1. **Reader-facing report.** This is the main piece, because the reader won't see the working files. The skill assigns it to the synthesis stage (`references/synthesise/reader-report.md`). That file is also unreadable here, so the report is emulated as well and should say so. It should carry the `provisional` status, what that status permits and forbids, and the fact that the audit was a same-context self-review.
2. **Epistemic Profile.** A short summary of the evidence, broken out by dimension (for example search quality, which users are affected, and operational risk) rather than given as one confidence number.
3. **World-Return Contract.** This sets out:
   - the action or observation (for example, retire the fallback behind a flag)
   - expected outcomes, indicators and thresholds (for example, zero-result rate, failed lesson finds, and effects on specific user groups)
   - time horizons, an owner and the monitoring scale
   - what would show the conclusion is wrong, and the rules for reopening
4. **Next eligible capabilities and their inputs.** Mainly an independent audit run in a separate context. If product approves an action, the decision stage follows.

The Inquiry Charter and the framing, evidence-plan, synthesis and audit artifacts are still produced and kept, but they're supporting records. The report is what the head of product relies on.

## The single record about the ordering mistake: a Practice learning signal

```yaml
practice_learning_signal:
  inquiry_id: <inquiry id, or a provisional one marked as such>
  inquiry_revision: <revision in which the misordering occurred>
  observation: >
    The evidence plan (design-inquiry) was compiled and run before framing (frame),
    even though the frame was unstable. The mistake was found partway through the run.
  expected_vs_observed: >
    Expected: frame runs before design-inquiry whenever constructs, boundaries
    or alternatives are unstable. Observed: design-inquiry ran first, so the
    evidence plan was built on a frame that hadn't been examined.
  affected_skill_or_policy: >
    How this run's DAG was compiled in oak-structured-inquiry (workflow step 3,
    frame -> design-inquiry), in emulated-reduced mode. The skill already states
    this order; the failure was in this run, not in the skill's text.
  confidence: <e.g. high that the order was wrong; low on the cause>
  recurrence_hypothesis: >
    When stage files can't be read and every stage is emulated in one
    conversation, stages may be run in an ad hoc order instead of the
    compiled order.
  pending_outcome: >
    Whether reframing changes the evidence plan or the conclusion. Fixing
    the order creates a new revision; the prior revision is kept, not rewritten.
  suggested_practice_destination: >
    The embedding Practice's learning/retrospective queue, for comparison
    across cases. Don't edit the skill or memory directly.
```

No other record is needed. Fixing the order means a new inquiry revision with framing run first and the evidence plan rebuilt from it. The earlier revision stays in the history and isn't rewritten.
