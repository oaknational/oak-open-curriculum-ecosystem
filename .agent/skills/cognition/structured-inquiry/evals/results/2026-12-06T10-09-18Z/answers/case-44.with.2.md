## Audit artifact: execution mode and independence

```yaml
execution_context:
  mode: emulated-reduced
independence: shared-context
```

Why these values:
- **`mode: emulated-reduced`.** You couldn't read the stage files, so you performed frame, design-inquiry, synthesise and audit from the skill description alone. That is the skill's degraded mode, and the same marker goes on each of those capability nodes and the artifacts they produced, not just the audit. You may claim conformance only for the invariant and completion checks you actually finished. Since you couldn't read the stage files, the checks those files would have defined weren't done, so record them as not completed.
- **`independence: shared-context`.** You drafted the conclusion and audited it in the same conversation. Under the skill's rules, that is always a self-review, whether the stage ran natively or emulated. It cannot count as independent assurance, and you shouldn't call it independent anywhere in the record.

As a result, the inquiry should close as **`provisional`**, not `validated`. That status lets the head of product treat the conclusion as a working basis for a reversible next step. It doesn't support a final retirement of the keyword fallback as an assured decision. To get independent assurance, run the `audit` stage in a separate context that has not seen the conclusion.

## What you hand to the head of product

The head of product won't see the working files, so the handoff (step 6) is:
1. **A reader-facing report.** Under the skill this is written and checked by the `synthesise` stage using its `reader-report.md` procedure. In your host that procedure was emulated, so the report has to say so. It must also state plainly that the status is `provisional`, that the audit was a same-context self-review rather than independent, and what that status allows and doesn't allow.
2. **A concise Epistemic Profile.** Show evidence strength, uncertainty and the open conflicts as separate dimensions, not one confidence number.
3. **A World-Return Contract.** This covers the intervention or observation (for example, a reversible retirement or a holdout), expected outcomes, indicators, time horizons, thresholds, owner, monitoring scale, defeaters and the rules for reopening.
4. **The next eligible capabilities and the inputs they need.** At minimum, an independent `audit` in a separate context.

The Inquiry Charter and the frame, evidence and synthesis artifacts are updated and kept, but they stay behind the report. The head of product doesn't need to read them. Nothing gets retired or changed until the decision owner authorises it.

## The one record about the ordering mistake: a Practice learning signal (step 7)

```yaml
practice_learning_signal:
  inquiry_id: <your inquiry id>
  inquiry_revision: <revision in which the order was corrected>   # the earlier revision stays as it was; the correction is a new revision
  observation: >
    The run DAG put design-inquiry (the evidence plan) before frame. Partway
    through, it became clear the frame wasn't stable, so the evidence plan had
    been built on a frame that hadn't been checked.
  expected_vs_observed: >
    Expected: frame runs first because the constructs, boundaries and scales
    were unstable, then design-inquiry builds the plan on that frame.
    Observed: the plan came first and had to be re-run after framing.
  affected_skill_or_policy: structured-inquiry orchestration, step 3 (compiling the run DAG / stage ordering)
  confidence: <e.g. moderate; one case, emulated run>
  recurrence_hypothesis: >
    More likely when the stage files can't be read and the run is compiled from
    the skill description alone, so the frame-stability check before planning
    gets skipped.
  pending_outcome: >
    Whether the re-ordered plan changes the evidence collected or the conclusion,
    and whether this happens again in other emulated runs.
  suggested_practice_destination: Practice learning queue for orchestration and routing (for cross-case distillation)
```

This signal doesn't edit the skill or any memory. A durable fix to the ordering rule would need evidence from several cases, an evaluation against a baseline, a review, and a versioned update to the canonical skill.
