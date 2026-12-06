I don't have a file-writing tool in this session, so the code is below for you to add to the repo. I haven't run it.

## Contract (`stable_pq.py`)

**The heap I assumed:** `heap.push(x)`, `heap.pop_min()`, `heap.peek()`, `len(heap)`. It's a min-heap that orders elements with `<`. If its length method is `heap.len()` rather than `__len__`, change `_size` (one line).

**What the queue guarantees:**
1. `pop()` returns the value with the smallest priority. When priorities tie, it returns the one pushed first (FIFO), and this holds even when pushes and pops are interleaved.
2. `peek()` returns the same value `pop()` would, without removing it.
3. Calling `pop()` or `peek()` on an empty queue raises `IndexError`. The queue checks this itself rather than relying on what the heap does when empty.
4. Values never get compared, so they can be any type, including ones that can't be ordered.
5. **Precondition:** all priorities must form a total order with each other. If they can't be compared at all, a `TypeError` propagates from the heap. NaN isn't supported and gives undefined order.
6. **Cost:** `push` and `pop` cost the same as the heap's operations (O(log n)). `peek` and `len` are O(1). Each entry adds O(1) extra memory.

**How stability works:** each entry is stored in the heap as `(priority, seq, value)`, where `seq` is a counter that only goes up. Since `seq` is unique, no two keys in the heap are ever equal. So the order never depends on how the heap breaks ties, and the comparison never reaches `value`. Python integers don't overflow, so the counter can't wrap.

```python
from itertools import count


class StablePriorityQueue:
    """Min-priority queue; equal priorities are served in insertion order."""

    __slots__ = ("_heap", "_seq")

    def __init__(self, heap_factory):
        self._heap = heap_factory()
        self._seq = count()

    def _size(self):
        return len(self._heap)  # adjust if the heap exposes .len()

    def __len__(self):
        return self._size()

    def push(self, value, priority):
        self._heap.push((priority, next(self._seq), value))

    def pop(self):
        if not self._size():
            raise IndexError("pop from empty priority queue")
        return self._heap.pop_min()[2]

    def peek(self):
        if not self._size():
            raise IndexError("peek at empty priority queue")
        return self._heap.peek()[2]
```

## Tests (`test_stable_pq.py`, pytest)

These run against a small stand-in built on `heapq` that has the same API. To run them against the real heap, point `HEAP` at it.

```python
import heapq
import random

import pytest

from stable_pq import StablePriorityQueue


class FakeHeap:
    def __init__(self):
        self._a = []
    def push(self, x):
        heapq.heappush(self._a, x)
    def pop_min(self):
        return heapq.heappop(self._a)
    def peek(self):
        return self._a[0]
    def __len__(self):
        return len(self._a)


HEAP = FakeHeap  # swap for the real heap class


@pytest.fixture
def q():
    return StablePriorityQueue(HEAP)


class Opaque:  # cannot be ordered
    __lt__ = __gt__ = __le__ = __ge__ = None


def drain(q):
    return [q.pop() for _ in range(len(q))]


def test_orders_by_priority(q):
    for v, p in [("c", 3), ("a", 1), ("b", 2)]:
        q.push(v, p)
    assert drain(q) == ["a", "b", "c"]


def test_equal_priorities_are_fifo(q):
    for v in "abcde":
        q.push(v, 0)
    assert drain(q) == list("abcde")


def test_fifo_within_each_priority_mixed(q):
    for v, p in [("x1", 2), ("y1", 1), ("x2", 2), ("y2", 1), ("x3", 2)]:
        q.push(v, p)
    assert drain(q) == ["y1", "y2", "x1", "x2", "x3"]


def test_stability_survives_interleaving(q):
    q.push("a", 1); q.push("b", 1)
    assert q.pop() == "a"
    q.push("c", 1)
    q.push("d", 0)
    assert drain(q) == ["d", "b", "c"]


def test_values_are_never_compared(q):
    o1, o2 = Opaque(), Opaque()
    q.push(o1, 5); q.push(o2, 5)
    assert q.pop() is o1 and q.pop() is o2


def test_peek_matches_pop_and_does_not_remove(q):
    q.push("a", 2); q.push("b", 1); q.push("c", 1)
    assert q.peek() == "b"
    assert len(q) == 3
    assert q.pop() == "b"
    assert q.peek() == "c"


def test_len_tracks_contents(q):
    assert len(q) == 0
    q.push("a", 1); q.push("b", 1)
    assert len(q) == 2
    q.pop()
    assert len(q) == 1


@pytest.mark.parametrize("op", ["pop", "peek"])
def test_empty_raises_index_error(q, op):
    with pytest.raises(IndexError):
        getattr(q, op)()


def test_empty_after_drain_raises(q):
    q.push("a", 1); q.pop()
    with pytest.raises(IndexError):
        q.pop()


def test_incomparable_priorities_raise_type_error(q):
    q.push("a", 1)
    with pytest.raises(TypeError):
        q.push("b", "one")


def test_matches_stable_sort_model_randomised():
    rng = random.Random(1234)
    for _ in range(200):
        q = StablePriorityQueue(HEAP)
        model = []  # (priority, seq, value)
        seq = 0
        for _ in range(rng.randint(0, 60)):
            if model and rng.random() < 0.35:
                model.sort(key=lambda t: (t[0], t[1]))  # stable reference
                assert q.peek() == model[0][2]
                assert q.pop() == model.pop(0)[2]
            else:
                p = rng.randint(0, 4)  # small range forces many ties
                q.push(seq, p)  # value == seq lets us check identity
                model.append((p, seq, seq))
                seq += 1
            assert len(q) == len(model)
        model.sort(key=lambda t: (t[0], t[1]))
        assert drain(q) == [v for _, _, v in model]
```

## Assumptions to check
- **Language:** I picked Python because the API names look Pythonic. If you're using another language, the same design (a composite key ending in a sequence number) carries over directly.
- **Ordering:** the heap must order by `<` on the whole element, and tuples compare field by field. If the heap takes a separate key, push `(priority, seq)` as the key and keep the value in the payload.
- **Interface:** `push(value, priority)` takes value first, priority second. Swap the order if your callers expect it the other way.
