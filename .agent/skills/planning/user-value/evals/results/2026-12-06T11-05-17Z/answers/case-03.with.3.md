I don't have a file-writing tool in this session, so the code is below for you to paste in. I wrote it in Python and it hasn't been run.

## Contract (`StablePriorityQueue`)

- **Ordering:** `pop()` returns the item with the lowest priority value. If two items have the same priority, the one pushed first comes out first, every time.
- **Items:** items never need to be comparable or hashable. Only priorities are compared, and priorities only need `<`.
- **Empty queue:** `pop()` and `peek()` raise `IndexError`. The queue checks this itself rather than relying on what the heap does when empty.
- **`peek()`:** returns the item `pop()` would return next, without removing it.
- **`len(q)`:** the number of items currently in the queue.
- **Cost:** `push` and `pop` are O(log n), and `peek` and `len` are O(1). These come straight from the heap, because each operation calls the heap exactly once.
- **Assumption about the heap:** I'm assuming the heap's elements are themselves the "comparable key", so it orders them with `<`. Each element is wrapped with a sequence number. No two elements are ever equal, so the heap's own tie-breaking never matters.

```python
# stable_pq.py
from itertools import count


class _Entry:
    __slots__ = ("priority", "seq", "item")

    def __init__(self, priority, seq, item):
        self.priority, self.seq, self.item = priority, seq, item

    def __lt__(self, other):
        if self.priority < other.priority:
            return True
        if other.priority < self.priority:
            return False
        return self.seq < other.seq  # equal priority: earlier push wins; item never compared


class StablePriorityQueue:
    def __init__(self, heap):
        self._heap = heap          # must provide push, pop_min, peek, len
        self._seq = count()

    def push(self, item, priority):
        self._heap.push(_Entry(priority, next(self._seq), item))

    def pop(self):
        if len(self) == 0:
            raise IndexError("pop from empty priority queue")
        return self._heap.pop_min().item

    def peek(self):
        if len(self) == 0:
            raise IndexError("peek at empty priority queue")
        return self._heap.peek().item

    def __len__(self):
        return self._heap.len()
```

## Tests

I can't reach your heap, so the tests use a small stand-in with the same four methods. To check against the real one, replace `HEAP_FACTORY` with your heap's constructor.

```python
# test_stable_pq.py
import heapq
import random
import pytest
from stable_pq import StablePriorityQueue


class StandInHeap:
    """Same API as the real heap; deliberately not stable on its own."""
    def __init__(self): self._a = []
    def push(self, x): heapq.heappush(self._a, x)
    def pop_min(self): return heapq.heappop(self._a)
    def peek(self): return self._a[0]
    def len(self): return len(self._a)


HEAP_FACTORY = StandInHeap


def make():
    return StablePriorityQueue(HEAP_FACTORY())


def test_empty_pop_and_peek_raise():
    q = make()
    assert len(q) == 0
    with pytest.raises(IndexError): q.pop()
    with pytest.raises(IndexError): q.peek()


def test_priority_order():
    q = make()
    for p in [5, 1, 3]:
        q.push(f"p{p}", p)
    assert [q.pop() for _ in range(3)] == ["p1", "p3", "p5"]


def test_fifo_among_equal_priorities():
    q = make()
    for i in range(50):
        q.push(i, 7)
    assert [q.pop() for _ in range(50)] == list(range(50))


def test_items_need_not_be_comparable():
    q = make()
    a, b = object(), object()
    q.push(a, 1); q.push(b, 1)
    assert q.pop() is a and q.pop() is b


def test_peek_does_not_remove_and_matches_pop():
    q = make()
    q.push("x", 2); q.push("y", 1)
    assert q.peek() == "y" and len(q) == 2
    assert q.pop() == "y"


def test_len_tracks_operations():
    q = make()
    q.push("a", 1); q.push("b", 1)
    assert len(q) == 2
    q.pop()
    assert len(q) == 1


def test_stability_survives_interleaving():
    q = make()
    q.push("a", 1); q.push("b", 0); q.push("c", 1)
    assert q.pop() == "b"
    q.push("d", 1)
    assert [q.pop() for _ in range(3)] == ["a", "c", "d"]


def test_matches_stable_sort_reference():
    rng = random.Random(1234)
    for _ in range(200):
        q, live, seq = make(), [], 0
        for _ in range(rng.randint(0, 60)):
            if live and rng.random() < 0.4:
                live.sort(key=lambda t: (t[0], t[1]))
                assert q.pop() == live.pop(0)[2]
            else:
                p = rng.randint(0, 4)  # few values so ties are common
                q.push(("item", seq), p)
                live.append((p, seq, ("item", seq)))
                seq += 1
            assert len(q) == len(live)
```

If your heap's `push` takes the key and the value as separate arguments (for example `push(key, value)` returning pairs), only the three places in `StablePriorityQueue` that call the heap need to change. In that case, pass `(priority, seq)` as the key. The contract and the tests stay the same.
