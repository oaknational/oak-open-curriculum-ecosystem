**Short answer: No, not by itself.** Component-level tests can support a cross-scale reliability claim only if you also have evidence for the bridge between the two scales. Without that, the claim goes beyond what was tested.

## Why the evidence doesn't carry up

Workflow reliability is a property of the whole system, and a lot of it comes from things no component test can see:

- **Interaction effects.** Two components can each pass their own tests and still fail together. Examples: mismatched assumptions about units, ordering, idempotency, timeouts or schema versions.
- **Composition math.** Reliability multiplies along a chain. Ten steps that each succeed 99% of the time give about 90% end to end, and that's before counting correlated failures.
- **Correlated failure.** Unit tests usually treat failures as independent. In production, a shared dependency, a shared config or a retry storm can take down many components at once.
- **Emergent load behaviour.** Queueing, contention, backpressure and cascading timeouts only show up when the parts run together under realistic load. They get worse at scale, often non-linearly.
- **Environment gap.** Mocks and stubs encode your assumptions about neighbouring components. A test against a mock checks the component against your model of the world, not against the real world.
- **Workflow-level failure modes.** Partial completion, compensation and rollback, human handoffs, retries that duplicate side effects, and long-running state drift don't exist at component scope.

"Across scales" adds another gap. Evidence gathered at one size (data volume, concurrency, number of tenants, duration) doesn't automatically hold at another. You need either evidence that the behaviour is scale-invariant or tests at the scales you're making claims about.

## What would justify the claim

You'd need component evidence plus bridge evidence:

1. **Contract or integration tests** that check the interfaces actually match, against real neighbours rather than only mocks.
2. **End-to-end tests** of the workflow paths you care about, including failure and recovery paths.
3. **Load and soak tests** at each scale you're claiming, or a validated model showing how behaviour scales.
4. **Fault injection or chaos tests** for correlated and dependency failures.
5. **Production telemetry** such as SLOs, error budgets and incident history, which is the most direct evidence of workflow reliability.
6. **An explicit composition argument** that names the independence or isolation assumptions and gives evidence for each one.

## What component evidence does support

It's a necessary input and makes a fair claim on its own terms: each component meets its specification under the tested conditions. You can also argue that it rules out a class of failures. A reasonable phrasing is: *"Component behaviour is verified; workflow reliability at scale X is not yet evidenced. The missing bridges are A, B and C."*

If you have a specific claim and evidence set in mind, I can run the `oak-parallax-audit` skill on it. It checks for missing scales, unsupported bridge claims and evidence that could defeat the conclusion, and it would show exactly which gaps apply in your case.
