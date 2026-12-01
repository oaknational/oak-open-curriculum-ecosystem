**No, not by itself.** Component-level tests can support a workflow-reliability claim, but they can't establish one. The gap gets wider as the claim covers more scales.

### Why component evidence falls short

1. **Reliability comes from the whole workflow, not the parts.** Most workflow failures happen between components: ordering, retries, partial failures, timeouts, idempotency, contention for shared resources, backpressure, and two sides assuming different things about an interface. Unit and component tests usually stub these interactions out.
2. **Per-step reliability multiplies.** A workflow of 20 steps that each succeed 99.9% of the time succeeds only about 98% of the time end to end, and that assumes the failures are independent. Correlated failures, such as a shared database or a retry storm, can make it worse.
3. **Scale brings failure modes a small test can't show.** Queue saturation, lock contention, connection-pool exhaustion, tail latency adding up across fan-out, rate limits, GC pauses, and data-volume edge cases appear only at certain sizes. A test at small N tells you about small N.
4. **"Across scales" is a claim about a range.** Evidence from one operating point doesn't cover others unless you have a model showing how behaviour changes with scale and a reason to trust that model.
5. **The test conditions may not match the claim's conditions.** Mocks, synthetic data, a single region and warm caches all narrow what the evidence actually covers.

### What component evidence does support

- Each component meets its own contract under the conditions tested.
- Some confidence in the parts. You need this before a workflow claim, but it isn't enough on its own.
- Narrow workflow claims, if you separately show that the components compose correctly: their contracts line up, failures stay contained, and timeouts and retries fit together.

### What would justify the claim

- **Integration and end-to-end tests** of the real workflow, including failure injection (killed dependencies, slow responses, partial writes).
- **Load and soak tests at each scale you claim**, or at least at the ends and the expected knee points, with measured success rates and tail latencies.
- **Composition evidence**: a check that each provider's guarantees meet what its consumer assumes at every interface.
- **Production telemetry** (SLOs, error budgets, incident history), if the claim is about real-world reliability.
- **An explicit scope** for the claim: which workflows, what scale range, what failure model, and what reliability target.

### How to phrase it honestly

Narrow the claim to what the evidence covers. For example: "Components A–F pass their contract tests; end-to-end reliability has been verified only at ≤1k req/s in staging; behaviour above that is unverified." Don't say "the workflow is reliable at scale."

If you have a specific claim and its evidence, I can assess the claim against them. The `oak-assess-specification` and `oak-specify-connection` skills fit that kind of check.
