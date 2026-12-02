**No, not on its own.** Component tests show that each part behaves correctly under the conditions you tested. A claim that the whole workflow is reliable across scales is a different kind of claim. To get from one to the other you need a bridge claim, and that bridge needs its own evidence.

**Why the jump fails**

1. **Different unit of analysis.** Component tests measure the parts. Workflow reliability is about how the parts behave together: ordering, handoffs, retries, partial failures and contention. Many workflow failures come from those interactions, so a component that passes alone can still fail inside the workflow.
2. **Behaviour can change with scale.** Concurrency, queue backpressure, rate limits, resource exhaustion, timeout cascades, rare errors that become frequent at volume, and data-distribution drift often only show up at larger scales. Passing at one scale says little about another unless you know behaviour stays the same as scale grows. That usually has to be shown, not assumed.
3. **Composition isn't free.** Even if every component is 99.9% reliable, a 20-step chain is only about 98% reliable, and that assumes failures are independent. Shared dependencies make failures correlated, which usually makes things worse.
4. **"Across scales" is plural.** The claim covers request volume, data size, number of tenants, time horizon and organisational scope. Component evidence usually covers one point on one of these.
5. **The test conditions limit the claim.** Mocks, fixtures and synthetic inputs set how far the result reaches. A mocked dependency can't tell you how the real one behaves under load.

**When component evidence does contribute**

It can support a scoped version of the claim when you also have:
- **Contract or interface tests** showing each component's guarantees cover what its consumers assume.
- **Integration or end-to-end tests** of the composed workflow, including failure injection.
- **Load, soak or chaos tests** at the scales you're claiming, or a reasoned argument plus data for extrapolating beyond them.
- **Production telemetry** such as SLO data, error budgets and incident history.
- **An explicit failure model:** independence assumptions, shared dependencies, and how retries and idempotency behave.

**A defensible way to phrase it**

> "Components A–F meet their specs under the tested conditions. Integration tests cover the main workflow paths at roughly N requests per second. Reliability at 10N or with multiple tenants has not been demonstrated."

In short, component tests are necessary but not sufficient. Narrow the claim to what the evidence covers, or collect evidence at the workflow level and at each scale you want to claim.

If you have a specific claim and evidence set, I can run a structured audit (the `oak-parallax-audit` skill) or map the scales and bridge claims explicitly (the `oak-parallax-frame` skill).
