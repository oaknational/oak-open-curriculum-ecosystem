The specification is settled, so I'm not running a separate value or specification pass. There's no repository, so I couldn't read the plan estate (schema, templates, directives). Below is the delivery-plan body to drop into the delivery-plan template. Like every new plan it starts as a `sketch` and doesn't govern any work until you sign off on it.

---

## Delivery plan: stable priority queue for the scheduler

**Status:** sketch

### Goal
On each tick the dispatch loop gets the most urgent job. Jobs with the same priority are dispatched in the order they arrived, so none of them can be starved or reordered.

### Users and value
- **Scheduler dispatch loop:** each tick it pops one job and gets a predictable result. Push and pop stay O(log n) as the queue grows.
- **Developers who maintain the scheduler:** when two jobs have the same priority, the order is fixed by arrival, so dispatch order is easy to reason about and debug.

### Mechanism
- Use a binary min-heap (the `heapq` module) whose entries are `(priority, seq, payload)`.
- `seq` comes from a counter on the queue instance. It goes up on every push and is never reset.
- Tuples compare by `priority` first, then by `seq`. That gives:
  - the lowest priority comes out first;
  - with equal priorities, the earlier push has the smaller `seq`, so it comes out first (FIFO);
  - because the counter is never reset, FIFO still holds when pushes and pops are interleaved: a later push always gets a larger `seq` than anything already in the heap;
  - `seq` is unique, so the comparison never reaches `payload`. Payloads don't need to be orderable, and the heap can't raise a `TypeError` on them.
- `heappush` and `heappop` are O(log n), which meets the complexity requirement.
- `pop` on an empty heap raises `EmptyQueue`, a new exception defined in the module. It does not let `IndexError` leak out.

### Interface (no more than the contract)
```python
class EmptyQueue(Exception): ...

class StablePriorityQueue:
    def push(self, priority, payload) -> None
    def pop(self) -> tuple[priority, payload]   # raises EmptyQueue
```

### Acceptance criteria and proofs
| Criterion | Proof |
|---|---|
| Pop returns the item with the lowest priority | repo-safe: `test_pop_lowest_priority` |
| Equal priorities come out FIFO | repo-safe: `test_equal_priorities_fifo` |
| FIFO holds when pushes and pops are interleaved | repo-safe: `test_interleaved_push_pop_keeps_fifo` |
| Pop on an empty queue raises `EmptyQueue` | repo-safe: `test_empty_pop_raises` |
| Push and pop are O(log n) | **Not covered by the four tests.** The only proof is that the design uses `heapq` and nothing else, checked in review. If you want a test to prove it, that's a fifth test and your decision. |

### Out of scope
`peek`, `__len__`/`__bool__`, decrease-key, removal, thread safety, persistence, and iteration. None of these are in the contract.

### Todos (one slice, one PR)
1. Add `EmptyQueue` and `StablePriorityQueue` as described above.
2. Run the four existing acceptance tests and make them pass. Don't change the tests.
3. Wire the queue into the dispatch loop: call `push` when a job arrives and `pop` on each tick. Catch `EmptyQueue` as "nothing to dispatch this tick".

### Review dispositions
None (empty ledger).

---

**One point for you to confirm:** the contract gives the dispatch loop no way to check whether the queue is empty, so the plan has the loop catch `EmptyQueue` on idle ticks. That works with the contract as written. If you'd rather the loop check first, adding `__len__` would expand the contract, and that's your call.
