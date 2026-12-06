# Use value of a reusable stable priority queue

The working directory is empty, so this is based only on your description. There are no existing stories or IDs to carry over. Every requirement below is a **proposal or assumption**. Nothing here comes from observing real use.

## 1. What the value claim covers

- **Owner's aim (assumed):** one reusable queue that scheduling components can rely on for predictable selection order.
- **What you control:** the queue's contract and implementation. Whoever owns a scheduler controls that scheduler's policy. No one has chosen an application yet.
- **Limit:** each level's evidence supports claims at that level only. Passing queue tests says nothing about how well a scheduler performs. A well-behaved scheduler says nothing about outcomes for people.

## 2. The three levels

### Level A: the queue (the consumer is the code that calls it)

**Use value:** a caller can always take out the highest-priority item, and items with equal priority come out in the order they went in. This gives deterministic, explainable selection without each caller adding its own tie-breaker.

**Contract decisions still open.** Each should be decided by how a real scheduler uses the queue, not by taste:

| Decision | Options | Which scheduler need decides it |
|---|---|---|
| Meaning of "stable" | FIFO by insertion sequence among equal priorities | Is insertion order the tie rule the scheduler actually wants? |
| Priority order | min-first / max-first; comparator must be a consistent total ordering | The scheduler's priority domain |
| Re-inserting an item | gets a new sequence number (goes to the back of its tie group) or keeps its old one | Requeue after preemption or retry |
| Changing priority or removing an item | not supported / update or remove by handle / lazy deletion | Aging, cancellation, deadlines |
| Empty pop or peek | error / optional value | How the caller handles failure |
| Invalid input | comparator throws or is inconsistent, NaN priorities | Avoid failing silently |
| Resource limits | time complexity of push and pop, memory, capacity, sequence-counter overflow | Queue size and lifetime |
| Concurrency | single-threaded (caller synchronises) or thread-safe | Worker model |
| Iteration and snapshots | none / unordered / ordered | Observability and debugging |

**Implementation options:**
- **Binary heap keyed on (priority, insertion sequence):** stable because the sequence is unique. O(log n) per operation. Adding a handle map supports update and remove.
- **Bucket queue (one FIFO per priority level):** O(1) per operation, but only works if priorities are a small integer range. Which option fits depends on the priority domain, which is still unsettled.

**Evidence that would establish conformance:**
- Example tests for ties, empty behaviour, invalid input and requeue rules.
- Property-based tests against a reference model. The model sorts all inserted items stably by priority, and the queue's pop order must match it under random mixes of push, pop, update and remove.
- Heap and handle invariants checked after each operation.
- Benchmarks against the declared complexity and memory bounds.
- Optionally, formal reasoning about the ordering invariant.

**What this cannot establish:** that any scheduler needs these guarantees, or can use them.

### Level B: the scheduler (the consumer is a scheduling component)

**Use value (hypothesis):** dispatch order is reproducible and explainable, so runs can be replayed and debugged, and equal-priority work is dispatched first-come-first-served. If two or more schedulers share the queue, they also share one tested ordering mechanism instead of each having its own.

**Where the queue and scheduler can clash:**
- **Preemption and retry:** a requeued task gets a new sequence number and jumps behind newer peers. That may break what the scheduler intends.
- **Aging and deadlines:** these change priorities. Without an update operation, the scheduler must remove and re-add items or rely on stale entries, which affects both stability and cost.
- **Concurrency:** if the queue is single-threaded, the scheduler must lock around it. The ordering guarantee then depends on the scheduler doing that correctly.
- **Starvation:** this comes from scheduling policy, not the queue. Stable ties do not prevent low-priority work from waiting forever.

**Implementation:** at least one real scheduler integrated with the queue. A usage scenario should state the scheduler's inputs, state, results, failures and its own obligations.

**Evidence:**
- Integration tests at the scheduler–queue boundary that check the requeue, aging and cancellation semantics.
- Deterministic replay: identical input traces produce identical dispatch sequences.
- Workload simulation: wait time per priority class and checks for starvation.
- For the reuse claim: a second independent scheduler adopts the queue without forking it or wrapping it to work around its semantics. Until then, the "reusable" value is an assumption, and generalising early has a real cost.

**What this cannot establish:** that the dispatch policy is right for any application, or fair to anyone affected by it.

### Level C: possible applications (no consumer yet)

The candidates are open: batch or job systems, build pipelines, message dispatch, simulation event loops, or a human-facing service such as appointment or case triage.

**Use value at this level is currently unknown.** I am not inventing a persona or outcome claim to fill the gap.

If a human-service application is chosen, stable ties put first-come-first-served among equal priorities into code. That may be a fairness rule people rely on, or it may be the wrong rule (for example, where need or vulnerability should outweigh arrival time). This is a policy and rights question that someone with authority must decide. It cannot be inferred from the queue's design.

**What would be needed then:** named affected people (including those who provide the service, or who are excluded before they ever enter the queue); a journey covering waiting and decisions; outcome hypotheses with their alternative explanations; and research or outcome-evidence methods. At that point, use structured-inquiry's `design-inquiry` stage rather than making up thresholds now.

**What lower-level evidence contributes here:** queue and scheduler tests give no evidence about timeliness, equity or what people experience.

## 3. How the levels link

| From | To | Link kind | What it lets you say |
|---|---|---|---|
| Heap + sequence implementation | Queue contract | realisation | Conforms within the stated conditions |
| Queue contract | Scheduler usage scenario | enablement | The scheduler relies on the guarantee; still needs a boundary test |
| Scheduler capability | Application use | enablement (unknown) | Gap: no application named |
| Application use | Outcome for people | contribution (unproposed) | Gap: needs a theory of change and evidence |

## 4. Candidate stories (status: candidate, not ready)

- **Q1:** As a scheduler, I take the highest-priority pending item, with equal priorities in insertion order, so dispatch is deterministic. Ready once you have decided the requeue, empty and invalid-input semantics.
- **Q2:** As a scheduler with aging or cancellation, I update or remove a pending item by handle without breaking stable order. Only needed if a real scheduler needs it.
- **S1:** As a scheduler maintainer, I replay a recorded trace and get an identical dispatch sequence so I can debug ordering.
- **E1 (enabling task):** Identify the first one or two concrete schedulers and write their usage scenarios. This comes first, because it settles most of the open contract decisions in §2 (level A).

## 5. Review, gaps and when to reopen

I reviewed this myself, in the same conversation; nobody independent has checked it.

**Main gaps:**
- No named scheduler consumer.
- No priority domain.
- No decision on concurrency.
- No application.
- The reuse claim is unevidenced.

**My recommendation:** do E1 first. Then fix the contract around what that scheduler actually needs. Use a heap keyed on (priority, sequence) as the default. Add update and remove only if aging or cancellation is real. Make it single-threaded unless the worker model requires otherwise.

**Reopen this model when:**
- A scheduler's requeue or aging semantics conflict with the contract.
- A second consumer needs different tie rules.
- An application, especially a human-facing one, is chosen.
