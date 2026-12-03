# Does component-level test evidence justify a claim about workflow reliability across scales?

**Not on its own.** Component tests show that each part does what its spec says under the conditions you tested. A reliability claim about the whole workflow, at several scales, depends on more than that.

## Why the gap exists

1. **Composition.** A component can pass all its tests while the next component expects something different. Examples are ordering, idempotency, timeouts, error semantics and data shape. Component tests don't check whether one part's guarantees match what the next part assumes.
2. **Emergent behaviour.** Many workflow failures only exist when parts interact. Retry storms, cascading timeouts, lock contention, backpressure failures and partial-failure states are examples. No single component has these failures to test.
3. **Scale changes what fails.**
   - Rare events become routine. A one-in-a-million bug happens daily at a million runs a day.
   - Small error rates add up across steps. Twenty steps that each succeed 99.9% of the time give about 98% end-to-end.
   - Tail latency, queue depth, data volume and concurrency create failures that small test runs never trigger.
4. **Correlated failures.** Multiplying per-component reliabilities assumes the parts fail independently. Shared infrastructure, shared dependencies and shared config break that assumption, usually in the bad direction.
5. **Test conditions differ from real ones.** Mocks, stubs and clean fixtures remove the network, the data and the operational variety that actually cause failures.

## What would support the claim

- **Contract or compatibility checks** at each interface: does the provider's guarantee cover the consumer's assumption?
- **Integration and end-to-end tests** of the actual workflow path, including failure and retry paths.
- **Load and soak tests** at each scale the claim covers, run long enough for rare events to show up.
- **Fault injection** to test whether failures stay contained or spread.
- **Production evidence**: SLOs, telemetry and canary or staged rollouts at the target scale.

## When component evidence does count

It counts as part of the case when there is an explicit composition argument: the interfaces are shown to be compatible, any correlation between failures is bounded, the properties that matter at scale (concurrency, resource limits) are tested at component level, and workflow reliability is worked out from those pieces. Even then, the argument's assumptions need checking at the real scale.

## The honest alternative

Narrow the claim to what the evidence covers. For example: "Components A–F meet their specifications under conditions X; end-to-end reliability at scale Y has not been established."

If you have a specific workflow and set of evidence, I can run a structured audit of whether the claim holds and what would close the gaps, using the `oak-parallax` skill.
