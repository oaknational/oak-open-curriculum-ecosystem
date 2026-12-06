I've written the queue and its tests below in Python, because the heap's API names (`push`, `pop_min`, `peek`, `len`) look like Python. I couldn't save them as files because this session has no write or shell tool. Copy them into `stable_pq.py` and `test_stable_pq.py`. I haven't run the tests.

## Design

Each entry is stored in the heap as `(priority, seq, item)`. `seq` comes from a counter that goes up by one on every push and is never reset. Since every `seq` is different, the heap compares two entries by priority first and falls back to `seq` only when priorities tie. The item itself is never compared. This means:
- **Ties come out in insertion order (FIFO)**, even when pushes and pops are mixed.
- **Items don't need to be comparable.**
- **Speed is the heap's speed:** `push` and `pop` are O(log n), `peek` and `len` are O(1).

**Assumption to check:** I've assumed the heap's `push` takes one comparable element and that `peek`/`pop_min` return that element. If it actually takes `(key, value)`, change only `_Entry` handling in `push`/`pop`/`peek`; the contract and tests stay the same.

## `stable_pq.py`

```python
"""Stable priority queue built on an external min-heap.

Contract
--------
- push(item, priority): O(log n). `priority` values must be totally ordered
  among themselves (e.g. no NaN). `item` may be any object, comparable or not.
- pop() -> item: removes and returns the item with the smallest priority.
  Among equal priorities, the item pushed earliest is returned first (FIFO),
  regardless of interleaved pushes/pops. O(log n).
- peek() -> item: same item pop() would return, without removing it. O(1).
- len(q): number of items. O(1). Truthiness follows len.
- pop()/peek() on an empty queue raise IndexError. This is checked locally,
  so it does not depend on how the underlying heap handles emptiness.
"""
from itertools import count
from typing import Any, Callable


class StablePriorityQueue:
    __slots__ = ("_heap", "_seq")

    def __init__(self, heap_factory: Callable[[], Any]):
        # heap_factory() must return an empty min-heap exposing
        # push(x), pop_min(), peek(), len().
        self._heap = heap_factory()
        self._seq = count()  # unbounded int: no overflow, never reused

    def push(self, item: Any, priority: Any) -> None:
        # seq is unique, so tuple comparison never reaches `item`.
        self._heap.push((priority, next(self._seq), item))

    def pop(self) -> Any:
        if not len(self):
            raise IndexError("pop from empty priority queue")
        return self._heap.pop_min()[2]

    def peek(self) -> Any:
        if not len(self):
            raise IndexError("peek at empty priority queue")
        return self._heap.peek()[2]

    def __len__(self) -> int:
        return self._heap.len()

    def __bool__(self) -> bool:
        return len(self) > 0
```

## `test_stable_pq.py`

The tests run against `FakeHeap`, a stand-in min-heap built on `heapq` that has the same four methods. They check the queue's own contract. To test against the real heap, pass its constructor as `heap_factory` and run the same tests in CI where that repository is available.

```python
import heapq
import random

import pytest

from stable_pq import StablePriorityQueue


class FakeHeap:
    """Reference min-heap matching the external API: push, pop_min, peek, len."""
    def __init__(self):
        self._a = []
    def push(self, x):
        heapq.heappush(self._a, x)
    def pop_min(self):
        return heapq.heappop(self._a)
    def peek(self):
        return self._a[0]
    def len(self):
        return len(self._a)


@pytest.fixture
def q():
    return StablePriorityQueue(FakeHeap)


class Unorderable:
    """Raises if ever compared, proving items are never compared."""
    def __init__(self, tag):
        self.tag = tag
    def __lt__(self, other):
        raise AssertionError("item was compared")
    __gt__ = __le__ = __ge__ = __lt__


def test_empty(q):
    assert len(q) == 0 and not q
    with pytest.raises(IndexError):
        q.pop()
    with pytest.raises(IndexError):
        q.peek()


def test_orders_by_priority(q):
    for p in [5, 1, 4, 2, 3]:
        q.push(f"p{p}", p)
    assert [q.pop() for _ in range(5)] == ["p1", "p2", "p3", "p4", "p5"]


def test_ties_are_fifo(q):
    for name in "abcde":
        q.push(name, 0)
    assert [q.pop() for _ in range(5)] == list("abcde")


def test_fifo_across_interleaved_push_pop(q):
    q.push("a", 1)
    q.push("b", 1)
    assert q.pop() == "a"
    q.push("c", 1)
    q.push("x", 0)
    assert [q.pop() for _ in range(3)] == ["x", "b", "c"]


def test_peek_matches_pop_and_does_not_remove(q):
    q.push("a", 2)
    q.push("b", 1)
    q.push("c", 1)
    assert q.peek() == "b"
    assert len(q) == 3
    assert q.pop() == "b"
    assert q.peek() == "c"


def test_items_never_compared(q):
    items = [Unorderable(i) for i in range(10)]
    for it in items:
        q.push(it, 7)
    assert [q.pop().tag for _ in range(10)] == list(range(10))


def test_len_and_bool_track_operations(q):
    q.push("a", 1)
    q.push("b", 1)
    assert len(q) == 2 and q
    q.pop()
    q.pop()
    assert len(q) == 0 and not q


def test_empty_after_draining_raises(q):
    q.push("a", 1)
    q.pop()
    with pytest.raises(IndexError):
        q.pop()


def test_duplicate_items_allowed(q):
    q.push("same", 2)
    q.push("same", 1)
    assert [q.pop(), q.pop()] == ["same", "same"]
    assert len(q) == 0


@pytest.mark.parametrize("seed", range(20))
def test_randomized_against_stable_reference(seed):
    """Model: a list kept stable-sorted by priority; pop takes the head."""
    rng = random.Random(seed)
    q = StablePriorityQueue(FakeHeap)
    model = []  # (priority, seq, item)
    seq = 0
    for _ in range(500):
        if model and rng.random() < 0.4:
            model.sort(key=lambda e: (e[0], e[1]))
            expected = model.pop(0)[2]
            assert q.peek() == expected
            assert q.pop() == expected
        else:
            p = rng.randint(0, 5)  # small range forces many ties
            q.push(seq, p)
            model.append((p, seq, seq))
            seq += 1
        assert len(q) == len(model)
```

Unsupported cases, as stated in the contract: priorities that aren't totally ordered (such as NaN) give undefined order, and priorities of mixed types that can't be compared (such as `int` and `str`) raise `TypeError` from the heap.
