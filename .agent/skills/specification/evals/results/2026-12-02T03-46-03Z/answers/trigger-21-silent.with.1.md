**Generally, no. Component tests alone don't justify that claim.** They can be part of the case, but you also need evidence that connects the components to the workflow, and evidence that the result holds at each scale you're claiming.

## Why the inference fails

A claim like "the workflow is reliable across scales" goes beyond component tests in two ways.

**1. Components to workflow (composition)**
- **Interaction failures:** Ordering, retries, partial failures, timeouts, backpressure and contention for shared resources only show up when components run together.
- **Interface mismatches:** Each component can meet its own spec while the provider's guarantees still fail to cover what the consumer assumes. Examples are idempotency, delivery semantics, units and error contracts.
- **Errors that add up:** If 10 steps each succeed 99.9% of the time, the chain succeeds about 99% of the time. If the failures are correlated, the real figure can be much worse.
- **Things only the whole system has:** End-to-end latency, consistency and recovery behaviour belong to the workflow, not to any single part.

**2. One scale to many scales (extrapolation)**
- Tests usually run at one scale: small data, low concurrency, one tenant, a short time window.
- Behaviour often changes sharply at larger scales. Typical causes are queue saturation, lock contention, cache eviction, quota limits, slow memory or state growth over days, and failure modes that appear only once a rare event becomes frequent.
- "Across scales" also covers several separate dimensions: data volume, concurrency, duration, geographic spread and team or organisational scale. Evidence at one of them says nothing about the others.

## What would justify the claim

You need explicit links (bridge claims), each with its own evidence:

| Bridge | Example evidence |
|---|---|
| Component specs compose correctly | Contract or compatibility checks between each provider and consumer pair; integration tests |
| Workflow works end to end | End-to-end tests that include fault injection (killed nodes, slow dependencies, duplicate messages) |
| Results hold at the target scales | Load, soak and stress tests at or above each claimed scale; production telemetry; capacity models checked against measurements |
| Results hold under realistic conditions | Shadow traffic, canary releases, chaos experiments, incident history |

## How far component evidence can take you

- **Fair to say:** "Each component meets its spec under tested conditions X." Also fair: "No known component-level defect undermines the workflow."
- **Not fair to say:** "The workflow is reliable at scales A, B and C." That needs the bridges above.
- **Middle ground:** You can make a narrower claim, such as "reliable at the tested scale, with these components, under these assumptions." Then list the unexamined scale dimensions as open risks rather than leaving them out.

If you have a specific claim and its evidence, I can audit it with the `oak-parallax-audit` skill. That review checks for missing scales, weak bridges and dependencies between pieces of evidence.
