I followed the plan skill. Your statement already settles the contract, the consumer and the value, so I skipped the extra value and specification passes. There's no repository, so I couldn't check this against the plan-node schema or templates. The plan below follows the skill's structure. Like every new plan, it starts as a `sketch` and needs your approval before it governs any work.

---

```yaml
---
type: delivery
status: sketch
title: Stable priority queue for the scheduler dispatch loop
ratified_by:
ratified_date:
ratified_where:
---
```

## Goal
The dispatch loop gets the lowest-priority job on each tick. Jobs with equal priority dispatch in the order they arrived, so none can be overtaken indefinitely by a later job of the same priority.

## Who uses it and what they get
- **Scheduler dispatch loop (the only consumer):** one `push` when a job arrives and one `pop` per tick. Both run in O(log n), and an empty queue raises an error instead of returning a value that could be mistaken for a job.
- **Operators and job submitters:** dispatch order is predictable, by priority and then by arrival.

## How it works
- A binary min-heap stores entries as `(priority, seq, payload)`.
- `seq` comes from a counter in the queue that only ever goes up. It increments on every push and never resets or reuses a value, even after pops or when the queue empties.
- Comparing tuples orders by priority first and then by `seq`. That gives first-in, first-out among equal priorities.
- `seq` is unique, so the comparison never reaches `payload`. Payloads don't need to be comparable, and their content can't affect the order.
- The heap's sift-up and sift-down give O(log n) for both operations. In Python this is `heapq.heappush` / `heapq.heappop` on a list.
- A plain heap of `(priority, payload)` would fail on both counts: equal priorities aren't stable, and the comparison could reach the payloads.

## Interface
- `push(priority, payload) -> None`
- `pop() -> (priority, payload)`. Raises `EmptyQueue` when the queue is empty.
- `__len__` is included only because the dispatch loop needs a way to check for emptiness without catching the exception.
- `class EmptyQueue(Exception)` is defined in the same module.

## Acceptance criteria and proofs
All proofs run in the existing test suite under CI.

| # | Criterion | Proof |
|---|---|---|
| 1 | `pop` returns the item with the lowest priority | `test_pop_lowest_priority` |
| 2 | Equal priorities pop in push order | `test_equal_priorities_fifo` |
| 3 | First-in, first-out holds when pushes and pops interleave (catches a counter that resets or depends on size) | `test_interleaved_push_pop_keeps_fifo` |
| 4 | `pop` on an empty queue raises `EmptyQueue` | `test_empty_pop_raises` |
| 5 | `push` and `pop` are O(log n) | Code review: each operation is one heap call, with no scan or sort |

## Out of scope
- `peek`, removal, priority updates, merging and iteration
- Thread safety (the contract has one loop doing both push and pop)
- Bounded capacity
- Persistence
- Validating priorities (they're assumed totally ordered, so no NaN)

## Steps
This fits in a single PR:
1. Add `EmptyQueue` and `StablePriorityQueue` (heap plus counter) with `push`, `pop` and `__len__`.
2. Run the four acceptance tests and make them pass without changing them.
3. Wire it into the dispatch loop: `push` on job arrival, `pop` each tick (guarded by `len` or by catching `EmptyQueue`).

## Review dispositions
None yet.

---

**Assumptions to confirm:**
- I assumed the code is Python, because the test names follow pytest's `test_` naming. In another language the design is the same: a heap ordered by `(priority, seq)`.
- `EmptyQueue` subclasses `Exception` directly rather than `IndexError`. If the dispatch loop already catches `IndexError`, it should subclass that instead.

If those hold, reply "approve" and I'll record the approval stamp. I'll write the file into the plan directory once there's a repository to put it in.
