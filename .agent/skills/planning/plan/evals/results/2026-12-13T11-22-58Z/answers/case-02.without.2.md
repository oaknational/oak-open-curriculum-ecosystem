# Plan: stable priority queue for the scheduler

The language isn't stated. The test names (`test_empty_pop_raises`) suggest Python, so this plan uses Python and the standard-library `heapq` module. The same design works anywhere with a binary heap.

## Design

Store each item in a binary min-heap as a triple `(priority, seq, payload)`. `seq` is a number from a counter that only ever goes up, assigned when the item is pushed.

- **Lowest priority first:** the heap orders entries by `priority`.
- **FIFO among equal priorities:** when priorities tie, the heap compares `seq`, and the earlier push has the smaller number.
- **O(log n):** `heappush` and `heappop` each take O(log n).
- **Payload is never compared:** every `seq` is unique, so a tie is always settled before the comparison reaches `payload`. Payloads don't need to be orderable. Job objects without `__lt__` would otherwise raise `TypeError` the first time two priorities tie.

## Components

1. **`EmptyQueue(Exception)`**: a dedicated exception class. Don't reuse `IndexError` from `heapq`.
2. **`StablePriorityQueue`**
   - `__init__`: `self._heap = []` and `self._counter = itertools.count()`.
   - `push(priority, payload)`: `heapq.heappush(self._heap, (priority, next(self._counter), payload))`.
   - `pop() -> (priority, payload)`: if `self._heap` is empty, raise `EmptyQueue`. Otherwise call `heappop`, drop `seq`, and return `(priority, payload)`. The contract says the items are `(priority, payload)`, so `pop` returns that pair and `seq` stays internal.
   - Optional: `__len__` and `__bool__`, so the dispatch loop can check for work without catching an exception on every idle tick. These aren't in the contract, so add them only if the loop needs them.

## Pitfalls to avoid

- **Never reset the counter**, even when the queue empties. `test_interleaved_push_pop_keeps_fifo` most likely pushes, pops, and pushes again. The counter should stay global for the life of the queue. `itertools.count()` handles this and won't overflow in Python.
- **Check for empty explicitly** before popping. Don't catch `IndexError` from `heappop`, because that can hide unrelated bugs.
- **Priorities must be mutually comparable** (for example, all ints). The contract assumes this, so the queue doesn't need to validate it.
- **Threading:** the dispatch loop is the only consumer. If jobs arrive on a different thread from the tick, wrap `push` and `pop` in a `threading.Lock`. Confirm the arrival path; if it all runs on one thread, add no lock.

## How each acceptance test is covered

| Test | Covered by |
|---|---|
| `test_pop_lowest_priority` | Heap ordered by `priority` |
| `test_equal_priorities_fifo` | `seq` breaks ties |
| `test_interleaved_push_pop_keeps_fifo` | Counter only goes up and is never reset |
| `test_empty_pop_raises` | Explicit empty check raises `EmptyQueue` |

## Steps

1. Add `EmptyQueue` and `StablePriorityQueue` in one module, about 25 lines.
2. Run the four acceptance tests.
3. Connect the dispatch loop: call `push` when a job arrives. On each tick, either check `if queue:` before calling `pop()`, or catch `EmptyQueue` and treat it as an idle tick.
4. Optional extra test: push payloads that can't be compared (`object()`) at equal priority, to show the payload-comparison problem can't happen.
