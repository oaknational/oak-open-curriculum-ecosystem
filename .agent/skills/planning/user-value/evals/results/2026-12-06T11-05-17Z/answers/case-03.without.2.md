I don't have a file-writing tool in this session, so here are the two files to drop in. I used Python. The heap's exact `push` signature is the one thing I couldn't confirm, so I kept it in a single place in the code (see the assumption below).

## `stable_pq.py`

```python
"""Stable priority queue built on an external binary min-heap.

Contract
--------
- push(item, priority): add an item. `priority` values must be totally
  ordered among themselves (so no NaN). `item` can be anything and is never
  compared.
- pop() -> item: remove and return the item with the smallest priority.
  If several items share that priority, the one pushed first comes out
  first (FIFO). This is the stability guarantee.
- peek() -> item: return what pop() would return, without removing it.
- __len__, __bool__: number of items queued.
- pop() and peek() on an empty queue raise IndexError.

Complexity (inherited from the binary heap)
-------------------------------------------
push and pop take O(log n). peek and len take O(1). Space is O(n).

How stability works
-------------------
Each entry is stored as the key (priority, seq, item). `seq` is a counter
that only goes up and is never reused, so no two keys are ever equal. That
means:
  * order among equal priorities is set by `seq` (insertion order), and does
    not depend on how the heap breaks ties;
  * comparing two keys always stops at `seq`, so `item` is never compared.

Assumed heap API (the heap lives in another repository)
-------------------------------------------------------
heap.push(key), heap.pop_min() -> key, heap.peek() -> key, len(heap).
This is a min-heap on comparable keys. If the real signature differs
(for example push(key, value)), only _push_entry and _unwrap need to change.
"""

from itertools import count
from typing import Any, Callable, Generic, TypeVar

T = TypeVar("T")


class StablePriorityQueue(Generic[T]):
    def __init__(self, heap_factory: Callable[[], Any]) -> None:
        self._heap = heap_factory()
        self._seq = count()

    def push(self, item: T, priority: Any) -> None:
        self._push_entry((priority, next(self._seq), item))

    def pop(self) -> T:
        if not self._heap.__len__():
            raise IndexError("pop from empty StablePriorityQueue")
        return self._unwrap(self._heap.pop_min())

    def peek(self) -> T:
        if not self._heap.__len__():
            raise IndexError("peek at empty StablePriorityQueue")
        return self._unwrap(self._heap.peek())

    def __len__(self) -> int:
        return len(self._heap)

    def __bool__(self) -> bool:
        return len(self) > 0

    # --- adapter seam for the external heap ---------------------------------
    def _push_entry(self, entry: tuple) -> None:
        self._heap.push(entry)

    @staticmethod
    def _unwrap(entry: tuple) -> T:
        return entry[2]
```

## `test_stable_pq.py`

The tests run against two stand-in heaps that follow the assumed API. One is a correct min-heap. The other is deliberately unstable: on equal keys it pops the newest entry first. Both must give identical results, which shows the queue doesn't depend on how the heap breaks ties. To use the real heap, add its constructor to `HEAPS`.

```python
import heapq
import random

import pytest

from stable_pq import StablePriorityQueue


class RefHeap:
    """Correct binary min-heap with the assumed API (heapq-backed)."""
    def __init__(self): self._a = []
    def push(self, k): heapq.heappush(self._a, k)
    def pop_min(self): return heapq.heappop(self._a)
    def peek(self): return self._a[0]
    def __len__(self): return len(self._a)


class LifoOnTiesHeap:
    """Valid min-heap that breaks ties newest-first. It would break stability
    if the queue ever produced equal keys."""
    def __init__(self): self._a, self._n = [], 0
    def push(self, k):
        self._n += 1
        heapq.heappush(self._a, (k, -self._n))
    def pop_min(self): return heapq.heappop(self._a)[0]
    def peek(self): return self._a[0][0]
    def __len__(self): return len(self._a)


HEAPS = [RefHeap, LifoOnTiesHeap]  # add the real heap here


@pytest.fixture(params=HEAPS)
def q(request):
    return StablePriorityQueue(request.param)


def drain(q):
    out = []
    while q:
        out.append(q.pop())
    return out


def test_empty(q):
    assert len(q) == 0 and not q
    with pytest.raises(IndexError):
        q.pop()
    with pytest.raises(IndexError):
        q.peek()


def test_orders_by_priority(q):
    for item, p in [("c", 3), ("a", 1), ("b", 2)]:
        q.push(item, p)
    assert drain(q) == ["a", "b", "c"]


def test_fifo_among_equal_priorities(q):
    for i in range(50):
        q.push(i, 7)
    assert drain(q) == list(range(50))


def test_stability_with_interleaved_priorities(q):
    pushes = [("a1", 1), ("b2", 2), ("a2", 1), ("b1", 0), ("a3", 1), ("b3", 2)]
    for item, p in pushes:
        q.push(item, p)
    assert drain(q) == ["b1", "a1", "a2", "a3", "b2", "b3"]


def test_items_are_never_compared(q):
    class Opaque:
        def __lt__(self, other): raise AssertionError("item compared")
        __gt__ = __le__ = __ge__ = __lt__
    xs = [Opaque() for _ in range(10)]
    for x in xs:
        q.push(x, 0)
    assert drain(q) == xs
    q.push({"unorderable": 1}, 5)
    q.push({"unorderable": 2}, 5)
    assert [d["unorderable"] for d in drain(q)] == [1, 2]


def test_peek_matches_pop_and_does_not_remove(q):
    q.push("x", 2)
    q.push("y", 1)
    q.push("z", 1)
    assert q.peek() == "y" and len(q) == 3
    assert q.pop() == "y"
    assert q.peek() == "z"


def test_fifo_holds_across_interleaved_pops(q):
    q.push("first", 1)
    q.push("second", 1)
    assert q.pop() == "first"
    q.push("third", 1)
    assert drain(q) == ["second", "third"]


@pytest.mark.parametrize("seed", range(20))
def test_matches_stable_sort_reference(seed):
    rng = random.Random(seed)
    for heap in HEAPS:
        q = StablePriorityQueue(heap)
        model, out, expected, n = [], [], [], 0
        for _ in range(500):
            if model and rng.random() < 0.4:
                model.sort(key=lambda e: (e[0], e[1]))  # (priority, insert order)
                expected.append(model.pop(0)[2])
                out.append(q.pop())
            else:
                p = rng.randint(0, 5)          # small range forces many ties
                q.push(("item", n), p)
                model.append((p, n, ("item", n)))
                n += 1
            assert len(q) == len(model)
        assert out == expected
```

## Notes

- **How stability is guaranteed:** each entry gets a unique, ever-increasing sequence number, so no two keys are ever equal. Equal priorities therefore come out in insertion order no matter how the heap breaks ties, and items are never compared. The `LifoOnTiesHeap` stand-in exists to show this.
- **Assumption about the heap:** I assumed `push(key)` takes a single comparable key and `pop_min()`/`peek()` return it. If it is actually `push(key, value)` or similar, only `_push_entry` and `_unwrap` need to change.
- **Complexity:** everything is passed straight to the heap, so push and pop are O(log n) and peek and len are O(1).
- **Priority values:** they must be mutually orderable, so mixing types or using NaN is not supported. The sequence counter is a Python int and can't overflow.

I haven't run these tests because I can't execute code here. Run `pytest test_stable_pq.py`, and add the real heap to `HEAPS` so the tests also cover it.
