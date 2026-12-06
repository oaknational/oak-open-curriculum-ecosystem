# Orchestrate a Parallax inquiry: challenging the inquiry, and how a stage run is recorded: native or emulated, shared-context or independent

Part of [the `structured-inquiry` skill](../SKILL-CANONICAL.md). Read this at step 3, when a stage is about to run in this same context or its stage file cannot be read; at step 4, when you challenge the inquiry; and at step 4 or 5 before you record an execution mode or independence or claim independent assurance.

A stage performed by reading its stage file and following it is a native run of that stage. Use emulation only as an explicit degraded mode, when a stage file cannot be read: mark the capability node and produced artifact `execution_context.mode: emulated-reduced`, and check the emulated output against the stage's declared invariants and completion contract. Do not claim conformance when those checks cannot be completed. A stage run in the orchestrating context shares that context's anchors, sources and competence limits; record `independence: shared-context`. An audit run in the orchestrating context, native or emulated, is always a same-context self-review, recorded `independence: shared-context`; it can never satisfy a requirement for independent assurance. Independent assurance needs the `audit` stage run in a separate context that has not seen the inquiry's conclusions; its stage file says what that context is given and what it is not.

## 4. Challenge the inquiry

Search actively for:

- a plausible frame that changes the answer;
- an omitted scale, stakeholder, or interaction;
- unsupported bridge or crosswalk claims;
- dependent evidence presented as corroboration;
- disconfirming observations and alternative mechanisms;
- proxy, construct, selection, aggregation, and distributional failures;
- a cheaper inquiry or a reversible action that dominates further analysis;
- evidence that the task should be declined, reframed, or reopened.

Do not let the same pass count as independent assurance. Request a separate audit where independence is material.
