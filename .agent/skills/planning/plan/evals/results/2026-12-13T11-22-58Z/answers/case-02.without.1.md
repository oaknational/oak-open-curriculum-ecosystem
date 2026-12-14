# Plan: stable priority queue for the scheduler

The test names suggest Python, so this plan assumes Python.

## Design

Use a binary min-heap (`heapq`). Each heap entry is a tuple `(priority, seq, payload)`, where `seq` is a counter that goes up by one on every push.

- **Lowest priority first:** `heapq` always pops the smallest tuple, and `priority` is compared first.
- **FIFO among equal priorities:** when priorities tie, `seq` decides, so the item pushed earlier comes out first. The counter never resets or goes down, so this still holds when pushes and pops are interleaved. That is the case `test_interleaved_push_pop_keeps_fifo` checks.
- **Payloads are never compared:** every `seq` is unique, so a tie is always settled before Python reaches `payload`. Payloads don't need to be orderable, and the queue won't raise `TypeError` on things like dicts or job objects.
- **Complexity:** `heappush` and `heappop` are both O(log n).

## Interface

```python
class EmptyQueue(Exception):
    """Raised when popping from an empty StablePriorityQueue."""

class StablePriorityQueue:
    def __init__(self) -> None:
        self._heap: list[tuple[Any, int, Any]] = []
        self._counter = itertools.count()

    def push(self, priority, payload) -> None:
        heapq.heappush(self._heap, (priority, next(self._counter), payload))

    def pop(self) -> tuple[Any, Any]:
        if not self._heap:
            raise EmptyQueue("pop from empty priority queue")
        priority, _, payload = heapq.heappop(self._heap)
        return priority, payload

    def __len__(self) -> int:
        return len(self._heap)
```

`pop` returns `(priority, payload)`, which matches the contract's item shape. `seq` is internal and never returned. `__len__` lets the dispatch loop check `if queue:` cheaply. It is the only addition beyond the contract.

## Steps

1. **Exception:** define `EmptyQueue` in the queue module so the scheduler and the tests import it from the same place.
2. **Class:** implement `StablePriorityQueue` as above.
3. **Run the four acceptance tests:**
   - `test_pop_lowest_priority`: covered by heap ordering on `priority`.
   - `test_equal_priorities_fifo`: covered by the `seq` tie-break.
   - `test_interleaved_push_pop_keeps_fifo`: covered because the counter only increases.
   - `test_empty_pop_raises`: covered by the explicit empty check before `heappop`.
4. **Wire into dispatch:** on job arrival, call `queue.push(job.priority, job)`. On each tick, either check `if queue:` before popping, or catch `EmptyQueue` and treat it as an idle tick. Pick whichever matches how the loop already handles idle ticks. Don't let the exception escape the loop.

## Notes

- **Thread safety:** this design has none. If jobs arrive on a different thread from the one running the tick loop, put a `threading.Lock` around `push` and `pop`. If everything runs on one thread, no lock is needed.
- **Counter overflow:** not a concern. Python integers have no fixed size, so `seq` can't wrap around.
- **Out of scope:** removing items, changing a job's priority, and peeking. The contract doesn't ask for any of them, and they can be added later without changing this design.
