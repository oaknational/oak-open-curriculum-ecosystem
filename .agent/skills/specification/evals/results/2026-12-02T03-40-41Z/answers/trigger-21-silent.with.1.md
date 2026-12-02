**Not by itself.** Component-level tests can support a claim about workflow reliability across scales, but only if you add bridge evidence that links the two levels. Without that, the claim goes beyond what was tested.

**Why the gap exists**

1. **Composition isn't automatic.** If every component passes, you know each one meets its own contract under its test conditions. Workflow reliability also depends on how components interact: ordering, retries, partial failures, shared state, timeouts and contention. Those failures only appear when components run together.
2. **Unit mismatch.** Component tests usually measure correctness per call ("returns the right output for these inputs"). Workflow reliability is usually measured per run over time ("completes correctly X% of the time under real load"). Turning the first into the second needs a model, and that model is itself a claim.
3. **Scale is several things, not one.** "Across scales" can mean data volume, concurrency, number of steps, duration, number of tenants or org size. Each brings its own failure modes, such as queue backpressure, memory growth, rate limits, error compounding and coordination overhead. A component test at one scale says nothing about these unless the mechanism is known to stay the same as scale grows.
4. **Errors compound.** Even if components are independent, 20 steps at 99.5% each give about 90% end to end. If failures are correlated, through a shared dependency or a cascading retry, it can be much worse. Component pass rates can hide this.

**What would justify the claim**

- **A composition argument.** Show that each component's guarantees cover what the next component assumes (contracts on both sides of every interface), and include failure-handling behavior.
- **Integration or end-to-end tests** of the real workflow, including fault injection and partial failures.
- **Evidence at the scales you name.** Load, soak and concurrency tests at the scales the claim covers, or a demonstrated reason why behavior at one scale predicts another (for example, the same mechanism with linear resource use and no shared bottleneck).
- **Operational data**, if the workflow already runs: real completion rates, incident history and tail latencies.

**How to state it honestly**

With only component evidence, a defensible claim looks like: "Components X, Y and Z meet their specs under tested conditions; workflow reliability at scale is untested." Then list the specific bridge assumptions you are relying on, so readers can see what would need to hold.

If you have a specific claim and its evidence, I can audit it with the parallax-audit skill. It checks for missing scales and weak links between levels of evidence, which is this kind of gap.
