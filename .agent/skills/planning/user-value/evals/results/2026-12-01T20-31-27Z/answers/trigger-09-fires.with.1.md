I couldn't find the queue's code or specification: the working directory is empty and has no commits. So everything below is a **proposed** model of what the queue is for, built from the shape of the question (a reusable queue with a scheduler as its consumer). None of it has been observed. Where a choice depends on the actual queue, I've left it as an open question.

## 1. Purpose, scope and limits

| Item | Content | Status |
|---|---|---|
| Direct consumer | The **scheduler**, a consuming system that takes pending work from the queue. No human persona is needed at this level. | Assumption |
| Scheduler's purpose | Pick the next work item by a rule it can predict and reason about, without writing its own ordering logic. | Assumption |
| Boundary | The team controls the queue's contract and code. It does not control the scheduler's policy, what workload arrives, or what happens after an item is dequeued. | Assumption |
| Wider purpose | Unknown. I don't know what the scheduler serves (jobs, requests, people's cases), so I haven't invented a downstream user. | Explicit gap |

**Use value (V1):** the scheduler can hand ordering decisions to the queue and rely on getting the same answer every time: the highest priority first, and first-in-first-out among equal priorities. Empty, invalid and resource-limit cases behave in defined ways. That lets the scheduler's own logic stay simple and its behaviour stay reproducible.

**Costs:** each operation takes O(log n) time instead of O(1), there's a little memory per item to record insertion order, and the scheduler must meet the obligations below. If the queue is shared, the team also has to keep its interface stable.

## 2. Usage scenario (scheduler ↔ queue)

| Step | Scheduler does | Queue guarantees (G#) | Scheduler's obligation (O#) |
|---|---|---|---|
| Submit | `push(item, priority)` | G1: the item is kept and given an insertion position | O1: priority comes from a valid, comparable domain |
| Select | `pop()` / `peek()` | G2: returns a highest-priority item. G3: among equal priorities, the earliest inserted | O2: doesn't change an item's priority while it's queued (unless an update operation is part of the contract) |
| Empty | `pop()` on an empty queue | G4: a defined result (error, option or sentinel, but one fixed choice) | O3: handles that result |
| Invalid input | Bad priority | G5: rejected in a defined way and the queue is left unchanged | — |
| Load | Sustained pushes | G6: stated time and space limits; capacity behaviour if bounded | O4: stays within any bound, or handles back-pressure |
| Concurrency | Several producers or consumers | G7: **open question.** Either thread-safe with stated semantics, or single-owner | O5: if single-owner, the scheduler serialises access |

G7 has the most potential to break things at the seam. If the scheduler is concurrent and the queue isn't, every local test can pass while selection is wrong in production.

## 3. How the guarantees connect to wider capabilities

These links are typed. Only the last one is a causal claim, and it is marked as a hypothesis.

| From | Link (kind) | To | What it does *not* establish |
|---|---|---|---|
| Heap plus insertion counter (implementation) | realises (realisation) | Contract G1–G6 | That the contract is what the scheduler needs |
| Contract G2+G3 | enables (enablement) | **K1: deterministic dispatch.** The scheduler can say exactly which item runs next | That the scheduler's priority policy is sensible |
| K1 | enables (enablement) | **K2: reproducible scheduling.** Replay, debugging and audit of dispatch decisions | That the inputs (clocks, arrival order) are reproducible too |
| G3 (stable ties) | enables (enablement) | **K3: FIFO fairness within a priority level** | Fairness *across* levels: low-priority work can still starve |
| G4, G5 | enables (enablement) | **K4: predictable failure handling** in the scheduler loop | That the scheduler actually handles these cases |
| G6 | enables (enablement) | **K5: capacity planning** for the scheduler | Real latency, which depends on the workload and the host |
| Reuse of one contract | enables (enablement) | **K6: consistent ordering across schedulers**, with no duplicated, slightly different queues | That other consumers need the same semantics |
| K1–K5 | contribution (hypothesis) | Timely, fair completion of work for the system's eventual users | Not shown. Alternative explanations include policy, capacity and upstream arrival. No evidence collected |

**Main limit:** stable ordering is not workload fairness, timely completion or fair access. If the scheduler needs to protect against starvation (aging, quotas, deadlines), that is a separate capability. It belongs to the scheduler's policy or to an extended queue contract, and should be decided explicitly.

## 4. Candidate delivery slice

```text
ID / lifecycle: Q-S1 (candidate)
Actor: scheduler component
Change & purpose: provide a stable priority queue so dispatch order is
  deterministic and FIFO within a priority level
Consumer purpose: V1; enables K1–K4
Evidence basis: assumption, no code, spec or observed scheduler usage found
Acceptance outcomes:
  A1 pop order = highest priority, ties in insertion order (property tests)
  A2 empty/invalid behaviour as specified, queue unchanged on rejection
  A3 stated complexity holds (benchmark at representative sizes)
  A4 integration: the real scheduler's dispatch trace matches the queue's
     ordering under a mixed-priority workload
Failure/recovery: defined empty/invalid outcomes; capacity behaviour if bounded
Dependencies: decide G7 (concurrency), whether priorities are mutable, the
  priority domain, and whether to bound capacity
Readiness questions: see §5
```

A1–A3 test that the queue meets its contract. Only A4 shows that the scheduler can actually use it. Neither tells you anything about outcomes for end users.

## 5. Open questions that would change the model

1. Is the scheduler concurrent? This decides G7.
2. Does it need to change priorities, cancel items or remove arbitrary ones? Those change the contract and the data structure.
3. Does it need protection against starvation? If so, does the queue or the scheduler's policy own it?
4. Are there other consumers? K6 only adds value if they need the same semantics.
5. What does the scheduler ultimately serve? Without knowing, the contribution link has to stay a hypothesis.

**Review:** I reviewed this myself against the method's checklist. No independent review was done. It should be revisited once the queue's actual code or spec, or the scheduler's call pattern, is available.

**Next step:** point me at the queue and scheduler code (or describe them) and I'll replace the assumptions with what they actually do. Once the questions in §5 are answered, Q-S1 can be handed to planning.
