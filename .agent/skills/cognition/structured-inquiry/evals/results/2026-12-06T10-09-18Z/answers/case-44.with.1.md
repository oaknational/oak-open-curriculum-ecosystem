The skill's reference files settle all three answers. Because you couldn't read the individual stage files, every stage you ran in this conversation counts as an emulated, reduced run. Because you audited your own conclusion in the same conversation, that audit is a self-review, not independent assurance.

## 1. Audit artifact: execution mode and independence

```yaml
execution_context:
  mode: emulated-reduced
independence: shared-context
```

- **`emulated-reduced`**: the skill uses this mode when a stage file cannot be read. The same label goes on the audit's step in the plan and on the audit artifact. Frame, design-inquiry and synthesise get the same values, because they ran the same way.
- **`shared-context`**: the audit ran in the same conversation that drafted the conclusion, so it saw the same assumptions, sources and blind spots. The skill says such an audit is always `shared-context`, whether or not it could read its stage file. It can never satisfy a requirement for independent assurance.
- **Conformance is not claimed.** Emulated output must be checked against each stage's own rules and completion requirements, and those are in the stage files you couldn't read. Record that the conformance check could not be completed.

**Effect on status:** the head of product will act on this without seeing the working files. So label the result `provisional`, not `validated`. Before anyone relies on it, run the `audit` stage in a separate context that hasn't seen your conclusion.

## 2. What you hand to the head of product

1. **Reader-facing report.** This is the main thing they read, since they won't see the working files. It should:
   - open with the supported answer on retiring the keyword fallback, and its qualifications
   - cite a source beside each material claim
   - say what was consulted and what couldn't be opened
   - state the status (`provisional`) and that both the stages and the audit ran emulated and shared-context
   - list any unresolved conflicts
   - close with what evidence would change the conclusion
   - keep the evidence separate from any recommendation.
2. **Epistemic Profile.** A short assessment that rates each dimension of the evidence separately, not one confidence number.
3. **World-Return Contract.** If the fallback is retired or a reversible trial runs, this sets out what gets observed afterwards: the change made, expected outcomes, indicators (for example, zero-result or failed searches and how often teachers reformulate queries), time horizons, thresholds, owner, monitoring level, what would undermine the conclusion, and rollback or reopen rules.
4. **Next steps and their inputs.** The main one is an independent `audit` in a separate context, plus `decide` if the product team authorises an action choice.

You also keep the supporting artifacts on record: the Inquiry Charter and the frame, evidence, synthesis and any decision artifacts. Don't take any external action, such as switching off the fallback, unless you're authorised to.

## 3. The single record about the ordering mistake

The ordering mistake is a planning error that got corrected, so you report it as one Practice learning signal. You don't edit the skill or memory to fix it.

```yaml
practice_learning_signal:
  inquiry_id: INQ-lesson-search-keyword-fallback (provisional)
  inquiry_revision: r2 (r1 was the plan with the wrong order; r1 is kept, not overwritten)
  observation: >
    The compiled plan ran design-inquiry before frame. Partway through, framing
    turned out to be needed first, because the question's boundaries and
    alternatives were not stable enough to plan evidence against.
  expected_vs_observed: >
    Expected: frame runs first when the question, boundaries or alternatives are unstable.
    Observed: the evidence plan was drafted against a frame that had not been set,
    and had to be re-sequenced mid-run.
  affected_skill_or_policy: >
    structured-inquiry orchestrator, step 3 (compiling the plan): how stability
    is judged at admission. Also emulated-reduced execution, where the stage
    file that would have flagged the gap was unreadable.
  confidence: medium (single case)
  recurrence_hypothesis: >
    Likely to recur when the plan is compiled from the skill description alone
    (emulated-reduced) and frame instability is judged quickly.
  pending_outcome: >
    Whether the re-framed revision changes the evidence plan or the conclusion;
    to be confirmed by the independent audit.
  suggested_practice_destination: >
    Practice learning or calibration backlog, for comparison across cases before
    any versioned skill update.
```
