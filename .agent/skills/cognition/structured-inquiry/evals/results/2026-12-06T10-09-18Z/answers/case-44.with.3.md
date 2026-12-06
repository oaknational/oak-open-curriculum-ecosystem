The rules below come from the skill's orchestration references, which I could read. The individual stage files still can't be read here, so everything that follows treats your run as degraded.

## 1. Audit artifact: execution mode and independence

```yaml
execution_context:
  mode: emulated-reduced
  independence: shared-context
```

- **`mode: emulated-reduced`**: You ran the audit from the skill's description because its stage file couldn't be read. That is the explicit degraded mode. The same value belongs on the frame, design-inquiry and synthesise nodes and on their artifacts, since all of them were run the same way.
- **`independence: shared-context`**: You audited in the same conversation where you drafted the conclusion. That makes it a self-review, whether it was emulated or native, and it can never count as independent assurance.
- **Conformance**: Don't claim the run conforms to the stages. Emulated output has to be checked against each stage's invariants and completion contract, and those are in the files you can't read. Record that the checks could not be completed.

**Status:** `provisional`. The head of product can treat the conclusion as a working basis for a reversible step. It does not count as an assured recommendation for a final retirement. Getting assurance requires running the `audit` stage in a separate context that hasn't seen the conclusion.

## 2. What goes to the head of product

1. **Inquiry Charter**: purpose, decision owner, scope, and the scales that matter. It should note that the stages ran in emulated mode.
2. **Material frame, evidence and synthesis artifacts**: each carries the mode and independence values above, its provenance and its revision IDs.
3. **Epistemic Profile**: confidence stated on separate dimensions rather than as one number.
4. **World-Return Contract**: what action or observation follows, expected outcomes, indicators (for example, searches that currently only the keyword fallback answers), time horizons, thresholds, owner, monitoring scale, defeaters, and the conditions that reopen the question.
5. **Reader-facing report**: required here because the head of product will rely on the result without the working files. It should say plainly that the audit was a same-context self-review and that the status is `provisional`. The skill expects the `synthesise` stage to write and check this report, and that stage also ran emulated, so the report carries the same caveat.
6. **Next eligible capabilities**: first, an independent `audit` in a separate context. Second, a `decide` stage, but only if someone with authority asks for an actual retire-or-keep decision. The product team's question alone doesn't authorise it.

No outside action, such as switching the fallback off, happens unless it is authorised.

## 3. The one record for the ordering mistake: a Practice learning signal

```yaml
practice_learning_signal:
  inquiry_id: <your inquiry id>
  inquiry_revision: <revision in which the reorder happened>
  observation: >
    The plan ran design-inquiry (evidence plan) before frame. Partway through
    it became clear that framing had to come first.
  expected_vs_observed: >
    Expected: frame first (the construct and boundary of "retire keyword
    fallback" were not settled), then design-inquiry built on the stable frame.
    Observed: the evidence plan was drafted against a frame that had not been
    checked, so it had to be reordered and the earlier plan may have anchored
    the later work.
  affected_skill_or_policy: >
    structured-inquiry orchestration, step 3 run compilation (ordering of
    frame before design-inquiry), made worse by emulated-reduced execution
    without the stage files
  confidence: <e.g. moderate: one case>
  recurrence_hypothesis: >
    Likely to recur when stages are emulated from the skill description and
    the frame looks stable at first, so the frame stage is skipped or delayed.
  pending_outcome: >
    Whether the reordered plan changed the conclusion; the result of the
    independent audit.
  suggested_practice_destination: <the embedding Practice's routing/method-failure log>
```

- **Kind of event**: This is a routing failure. The record goes to the Practice under its own governance. Don't edit the skill or memory directly; a lasting fix needs evidence across several cases, a baseline evaluation and review.
- **Revision history**: The fix itself should be a new inquiry revision. Keep the original plan's revision as it was, and don't rewrite it to look as though the order was right from the start.

Fill in the placeholders in angle brackets (`<…>`) with your own IDs and values.
