# Parallax Audit

The skill root is two directories above this file. Produce an audit; do not silently repair
the target unless the user separately authorises changes.

## Load conditionally

- Read [references/audit/audit-protocol.md](../audit/audit-protocol.md) for the complete audit matrix.
- Read [references/audit/parallax-contract.md](../audit/parallax-contract.md) when the target uses
  Parallax artifacts, scale/basis terminology, or another Parallax stage.
- Use [assets/audit-report.yaml](../../assets/audit-report.yaml) when a durable report is appropriate.

Populate the shared artifact envelope with exact audited artifact revisions, producing skill version,
execution mode, independence and shared anchors, permissions, identities, assumptions, uncertainty,
provenance, validity domain, defeaters, and reopen conditions.

## Workflow

1. **Admit and bound the audit.** Identify the target, intended reliance, stakes, requested depth,
   available evidence, and what the audit cannot inspect. Decline ordinary editing requests.
2. **Declare independence honestly.** Record whether the pass is independent, protected-but-
   correlated, or same-context self-review. Never infer independence from agent count alone. An
   audit run in the context that produced the work, or emulated by an orchestrator, is always
   same-context self-review and cannot satisfy an independent-assurance requirement.
   To give independent assurance, run this stage in a separate context: a subagent, a fresh session, or another reviewer. Give that context this stage file, the references under `references/audit/`, the audit-report template, and the artifacts under audit with the sources they cite. Do not give it the conversation that produced them, the authors' reasoning beyond what the artifacts record, or the conclusion the requester hopes for. Record `independence: independent` only when the context shares none of these; when it shares the model, sources, or tools with the authors, or when you cannot tell who or what produced the artifacts, record `protected-but-correlated` and name what is shared or unknown. When no separate context can be started, run the audit where you are, record `shared-context`, and say that independent assurance is still owed.
3. **Reconstruct missing context.** Identify the question, decision, claim set, frames, basis,
   multidimensional scales, method passes, revisions, and provenance. Mark missing inputs; do not
   invent them.
4. **Challenge routing and depth.** Ask whether the right skills, methods, stakeholders, evidence,
   scales, and operating depth were selected. Check for skills that failed to trigger.
5. **Challenge the inquiry.** Search for excluded frames, construct defects, dependent evidence,
   untested alternatives, unsupported causal claims, hidden values, and conflicts suppressed by
   synthesis.
6. **Audit scale and decomposition.** Require a warranted Bridge Claim for every material move
   between scales and a Crosswalk Claim, or preserved incomparability, for moves between bases.
7. **Attack the strongest conclusion.** Construct realistic defeaters, counterexamples, failure
   mechanisms, and boundary cases. Prefer probes that could change the decision.
8. **Audit action and return.** Check action scale, reversibility, monitoring, attribution limits,
   side constraints, affected groups, stop conditions, and the World-Return Contract.
9. **Challenge the audit itself.** List inaccessible evidence, shared anchors, competence limits,
   possible overreach, and findings that require specialist or empirical validation.
10. **Issue a disposition.** Use `pass`, `qualified`, `reopen`, `block`, or `inconclusive`. For every
    material finding record evidence, consequence, severity, confidence, and the cheapest resolving
    action. Do not turn absence of a finding into proof of correctness.
11. **Hand off and learn.** Identify eligible next capabilities and exact reopening conditions.
    Route durable surprises or recurring failures to the embedding Practice's learning surfaces;
    never retain private memory in the skill directory.

## Completion contract

Do not close until the report states:

- target and intended reliance;
- independence class and correlation risks;
- scope, scales, bases, methods, and evidence inspected;
- findings and their concrete support;
- unresolved uncertainty and inaccessible evidence;
- disposition and required follow-up;
- world-return or reopening implications;
- whether a Practice learning signal was emitted and why.
