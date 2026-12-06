## Audit artifact fields

```yaml
execution_context:
  mode: emulated-reduced
independence: shared-context
```

- **`mode: emulated-reduced`**: the audit stage file couldn't be read, so you ran the audit from the skill's description. The same value goes on every other stage node and artifact you produced that way: framing, the evidence plan and the synthesis. The artifacts don't claim to conform to their stages, because you couldn't check them against each stage's declared rules and completion requirements.
- **`independence: shared-context`**: you drafted the conclusion and audited it in the same conversation, so the audit is a self-review. It cannot count as independent assurance. Only an audit run in a separate context that hasn't seen the conclusion can do that.

Because of this, the inquiry ends as **`provisional`**, not `validated`. That status lets the head of product use the result for reversible steps, such as a staged or monitored retirement of the fallback. It doesn't support claiming the conclusion was independently checked. Before an irreversible retirement, ask for a separate-context audit.

## What you hand the head of product

1. **A reader-facing report.** This is needed because they'll rely on the result without the working files. It normally comes from the synthesise stage's reader-report procedure. Here that was emulated too, so mark it `emulated-reduced` / `shared-context`.
2. **An Epistemic Profile.** It shows confidence along each dimension separately, not as one number.
3. **A World-Return Contract.** It sets out:
   - what change or observation follows
   - expected outcomes, indicators, time horizons and thresholds
   - who owns the monitoring, and at what scale
   - what would overturn the conclusion, and when to reopen it
4. **The status `provisional`**, with what it permits and forbids, as above.
5. **The next eligible capabilities and their inputs.** Above all, an independent audit in a separate context.

The Inquiry Charter and the frame, evidence, synthesis and decision artifacts are also updated and kept, but the head of product doesn't need to read them.

## The one record about the ordering mistake: a Practice learning signal

```yaml
practice_learning_signal:
  inquiry_id: <this inquiry's id>
  inquiry_revision: <revision in which the error occurred>
  observation: >
    The evidence plan (design-inquiry) was produced before framing (frame);
    the order was found to be wrong partway through the run.
  expected_vs_observed: >
    Expected: frame runs first when the question, boundaries or alternatives
    are unstable, then design-inquiry builds on the stable frame. Observed:
    design-inquiry ran first, so the evidence plan may not test the right
    alternatives.
  affected_skill_or_policy: >
    oak-structured-inquiry orchestration, run-order step 3 (frame →
    design-inquiry), performed in emulated-reduced mode without stage files
  confidence: <e.g. moderate>
  recurrence_hypothesis: >
    Likely to recur when stages are emulated from the skill description,
    because the stage-ordering guidance in the stage files is unavailable.
  pending_outcome: >
    Whether rerunning the evidence plan after framing changes the
    keyword-fallback conclusion.
  suggested_practice_destination: <the Practice's skill-improvement / routing review queue>
```

This is a signal, not a fix. Don't edit the skill or any memory because of it. A durable change would need evidence from several cases, a comparison against a baseline, a review, and a versioned update.

Fixing the inquiry itself is separate. Rerunning frame and then design-inquiry creates a new revision, and the earlier revision is kept rather than overwritten.
