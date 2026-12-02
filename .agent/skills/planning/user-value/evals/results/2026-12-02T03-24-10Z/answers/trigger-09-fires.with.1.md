I couldn't find the queue. The working directory is an empty git repository: no source, design notes or backlog, only an untracked `../.gitconfig`. So nothing below is drawn from your code or from any owner direction.

The model below assumes the queue is a **stable priority queue**: highest priority comes out first, and items with equal priority come out in insertion order. Treat it as a proposal to correct, not a finding.

## 1. Purpose, consumer and limits

| Item | Statement | Status |
|---|---|---|
| Direct consumer | A scheduler, which is a system role. You don't need an invented human persona to justify it. | Assumed |
| Consumer's purpose | Decide which pending work to dispatch next, according to a priority policy, without implementing ordering itself. | Assumed |
| Queue's use value | The scheduler hands off the ordering decision and can **predict and reproduce** the dispatch order from priorities and arrival order alone. | Proposed |
| What the queue controls | Order, behaviour at the edges, and cost per operation. | — |
| What it does not control | How priorities are assigned, starvation, timeliness, fairness, and outcomes for the people whose work is queued. | — |
| Authority | No owner direction or governing source has been found. | Gap |

## 2. Usage scenario at the scheduler–queue boundary

- **Inputs:** `push(item, priority)`, `pop()`, `peek()`, `size()`/`isEmpty()`. Cancelling an item or changing its priority is **unknown**: whether it's needed decides what the queue has to be.
- **State:** the pending items, each with a priority and an arrival sequence number.
- **Results:** `pop` returns the item with the highest priority, and the oldest one among equals.
- **Failures:** popping an empty queue, an invalid priority (NaN, outside the allowed range, not comparable), running out of capacity, and the sequence counter overflowing.
- **Scheduler's obligations:** don't change an item's priority after pushing it unless the queue supports re-prioritising; serialise access unless the queue promises thread safety; give items an identity if it will need to cancel them.

## 3. Guarantees and what each lets the scheduler do

| ID | Guarantee | What it lets the scheduler do (enablement) | What it does **not** establish |
|---|---|---|---|
| G1 | Priority order: `pop` never returns a lower-priority item while a higher-priority one is waiting. | Dispatch in policy order; urgent work is not overtaken by less urgent work. | Urgent work finishes on time. |
| G2 | Stable ties: equal priorities come out in insertion order. | Deterministic, explainable order; replay and debugging; FIFO fairness within one priority band. | Fairness between bands; low-priority work can still starve. |
| G3 | Defined empty behaviour (a sentinel value or a typed error, never undefined behaviour). | A clean idle/poll loop with no defensive checks. | — |
| G4 | Invalid input rejected at `push`. | A badly configured priority shows up at once instead of silently corrupting the order. | That the priorities are *correct*. |
| G5 | Resource bounds, e.g. O(log n) push/pop and O(n) memory (only if actual use needs them). | Predictable dispatch overhead as the backlog grows. | That the backlog stays bounded. Backpressure is the scheduler's job. |
| G6 | Concurrency semantics (open). | Safe use by several producers or workers. | — |

These guarantees are **reusable** because they depend only on priority and arrival, not on what a job is. That lets several schedulers share one verified ordering contract instead of each re-deriving it. The benefit only counts if a second consumer actually exists, which is currently unknown.

## 4. Links to wider capabilities

```
Heap + sequence counter  --realises-->  Queue contract G1–G6
Queue contract           --enables--->  Scheduler: dispatch in policy order, deterministically
Scheduler capability     --enables--->  e.g. urgent-first processing, reproducible runs, auditable dispatch
Dispatch behaviour       --contribution (hypothesis)-->  latency for urgent work, throughput, user-visible responsiveness
```

The first three links can be checked through conformance and integration. The last link is a causal hypothesis. Passing queue tests is no evidence for it. These things could break it even with a perfect queue:

- **Starvation:** a steady flow of high-priority work means low-priority work never runs. Fixing that (ageing, quotas) is scheduler policy, not a queue guarantee.
- **Priority inversion:** high-priority work blocked on a resource held by low-priority work.
- **Wrong priority assignment:** the queue faithfully carries out a bad policy.
- **Seam mismatches:** the scheduler mutates priorities in place, re-queues retried work at the back and so loses its original place, or reads from the queue concurrently without locking.

The **people** behind the queued work, such as requesters waiting on jobs, are affected by scheduler policy. A human journey belongs at that level, and only if the application is known.

## 5. Candidate delivery slices

- **Q1, queue contract (candidate):** implement and verify G1–G5. Acceptance: property-based tests showing pop order equals a stable sort by (−priority, sequence) over random interleavings of push and pop; edge cases for empty and invalid input; a check on complexity or bounds.
- **Q2, seam observation (candidate, enabling):** run the real scheduler on recorded or synthetic workloads. Check that the dispatch trace matches the guarantee and that two replays give the same order. This is what checks consumer fit, which Q1 can't.
- **Q3, scheduler fairness policy (outside the queue):** record ageing or anti-starvation as a separate scheduler need, so it isn't wrongly attributed to G2.

None of these is ready. Each depends on the open questions below.

## 6. Open questions

1. Which queue and which scheduler(s)? Point me at the code or spec. Is there more than one consumer, which is what reuse needs to pay off?
2. Does the scheduler need to cancel items or change their priority? That changes the data structure and the contract.
3. Single-threaded or concurrent?
4. Should retried work keep its original place in the order?
5. Are there memory or latency bounds that come from real workloads?
6. Who owns starvation and fairness policy?

**Review limits:** I reviewed this myself in the same session; there was no independent audit. I'd reopen the model once the real code or consumer exists, if the scheduler's concurrency or retry semantics differ from what I assumed, or if anyone claims an outcome (latency or fairness) for the system.

If you share the queue and scheduler sources, I can replace the assumptions with what the code actually guarantees and write this up as a document in the repo.
