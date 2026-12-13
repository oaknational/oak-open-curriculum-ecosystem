# Implementation plan: stable priority queue

I've assumed Python because the test names follow pytest conventions. The design carries over to other languages unchanged.

## Design

Use a binary min-heap (`heapq`) where each entry is `(priority, seq, payload)`. `seq` comes from a counter that goes up by one on every push.

- **Lowest priority first:** the heap orders entries by `priority` first.
- **Equal priorities come out in push order:** `seq` breaks ties, and since it only ever increases, the earliest push wins. This holds even when pushes and pops are interleaved, because `seq` is never reused or reset.
- **Payloads are never compared:** every `seq` is unique, so a tuple comparison always ends before it reaches `payload`. That means payloads don't need to support `<`, which matters because scheduler jobs probably don't.
- **O(log n):** `heappush` and `heappop` are both O(log n).

Use `itertools.count()` for the counter. Python integers don't overflow, so it never wraps.

## API

```python
class EmptyQueue(Exception):
    """Raised by pop() on an empty queue."""

class StablePriorityQueue:
    def __init__(self) -> None:
        self._heap: list[tuple[Any, int, Any]] = []
        self._seq = itertools.count()

    def push(self, priority, payload) -> None:
        heapq.heappush(self._heap, (priority, next(self._seq), payload))

    def pop(self) -> tuple[Any, Any]:
        if not self._heap:
            raise EmptyQueue("pop from empty priority queue")
        priority, _, payload = heapq.heappop(self._heap)
        return priority, payload

    def __len__(self) -> int:
        return len(self._heap)
```

- `pop` returns `(priority, payload)`, matching the contract's item shape. `seq` stays internal.
- `EmptyQueue` is its own exception class, so the dispatch loop can catch it without also catching unrelated `IndexError`s.
- `__len__` / `__bool__` let the dispatch loop check for an empty queue before popping instead of relying on the exception every tick. This is optional and costs nothing.

## Steps

1. **Add the module** (for example `scheduler/priority_queue.py`) containing `EmptyQueue` and `StablePriorityQueue` as above.
2. **Run the existing acceptance tests** against it:
   - `test_pop_lowest_priority`: heap ordering on `priority`.
   - `test_equal_priorities_fifo`: the `seq` tiebreaker.
   - `test_interleaved_push_pop_keeps_fifo`: `seq` keeps increasing across pops.
   - `test_empty_pop_raises`: the explicit empty check in `pop`.
3. **Wire it into the dispatch loop:** call `push(priority, job)` when a job arrives. On each tick, either check `if queue:` then `pop()`, or wrap `pop()` in `try/except EmptyQueue` and treat an empty queue as an idle tick.
4. **Optional extra test:** push payloads that can't be compared (for example `object()`) at equal priorities and check that nothing raises `TypeError`. This guards the "payloads are never compared" property, which none of the four acceptance tests covers directly.

## Edge cases and decisions

- **Priority type:** priorities must be mutually comparable (all ints, for example). Mixing types like `int` and `str` raises `TypeError` on push. That's acceptable and needs no extra handling.
- **Thread safety:** not included. The contract describes a single dispatch loop. If job arrivals come from other threads, protect `push` and `pop` with a `threading.Lock` in the caller or inside the class. Decide this based on how arrivals actually reach the loop.
- **Out of scope:** no `peek`, no changing priorities, no removal, because the contract doesn't ask for them. Each would be easy to add later.
