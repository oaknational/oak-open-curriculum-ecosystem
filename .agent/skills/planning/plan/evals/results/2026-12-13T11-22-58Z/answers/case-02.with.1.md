# Implementation plan: stable priority queue

## Design

Use a binary min-heap of entries shaped `(priority, seq, payload)`. `seq` comes from a counter on the queue instance that only ever goes up.

- **Lowest priority first:** the heap orders entries by `priority`.
- **FIFO among equal priorities:** ties fall to `seq`, so the item pushed first comes out first.
- **Payload is never compared:** every `seq` is unique, so comparison stops before reaching `payload`. Payloads don't need to be orderable.
- **O(log n):** `heapq.heappush` and `heapq.heappop` are both O(log n).

The test names suggest Python, so the plan uses `heapq`.

## Steps

1. **Define `EmptyQueue(Exception)`** in the same module as the queue, so the dispatch loop and the tests import both from one place.
2. **Write `class StablePriorityQueue`** with:
   - `__init__`: `self._heap = []` and `self._seq = itertools.count()`
   - `push(priority, payload)`: `heapq.heappush(self._heap, (priority, next(self._seq), payload))`
   - `pop()`: raise `EmptyQueue` if `self._heap` is empty. Otherwise run `heappop` and return `(priority, payload)`, leaving out `seq`.
   - Optional: `__len__` / `__bool__`, so the dispatch loop can check for work without catching the exception.
3. **Wire up the scheduler:** call `push` when a job arrives. On each tick, either check `if queue:` before `pop()` or catch `EmptyQueue`, depending on whether an idle tick is normal (check first) or unexpected (let it raise).
4. **Run the four acceptance tests.**

## How each test is covered

| Test | What makes it pass |
|---|---|
| `test_pop_lowest_priority` | The heap orders by `priority` |
| `test_equal_priorities_fifo` | `seq` breaks ties in push order |
| `test_interleaved_push_pop_keeps_fifo` | The counter is never reset or reused after a pop, so a later push always gets a larger `seq` |
| `test_empty_pop_raises` | `pop` checks for an empty heap before calling `heappop`, so `EmptyQueue` is raised instead of `IndexError` |

## Mistakes to avoid

- **Don't use `len(heap)` as the sequence number.** It shrinks after a pop, so a later item can reuse a smaller number and FIFO breaks. That's exactly what the interleaved test is there to catch.
- **Don't let `IndexError` escape from `pop`.** Callers expect `EmptyQueue`.
- **Don't return the internal entry tuple.** `pop` should return `(priority, payload)` as the contract says.
- **The counter won't overflow.** Python integers have no size limit.
