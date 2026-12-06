I couldn't save any files because this session has no write or shell tools. The code is below and I haven't run it. Python was my choice because you didn't name a language.

## Assumptions about the heap

- `push(x)` takes one item, and the heap orders items with `<`. If it actually takes `push(key, item)`, only `_Entry` and two lines in the queue need to change.
- What the heap does when empty is unknown, so the queue checks `len` itself and never calls `pop_min` or `peek` on an empty heap.

## Contract (`stable_pq.py`)

```python
"""Stable priority queue over an external binary min-heap.

Contract
--------
StablePriorityQueue(heap_factory)
    heap_factory() returns an empty heap with push(x), pop_min(), peek(), len().

push(key, value)
    Adds value with priority key. Keys must be totally ordered with each other
    using `<`. Values are never compared and can be any object.
    O(log n): one heap push.

pop() -> (key, value)
    Removes and returns the entry with the smallest key. If several keys are
    equal (neither a < b nor b < a), they come out in the order they were
    pushed (FIFO). This holds even when pushes and pops are interleaved.
    Returns the original key and value objects. O(log n): one heap pop_min.
    Raises EmptyQueueError if the queue is empty.

peek() -> (key, value)
    Returns what pop() would return, without removing it. O(1) if the
    heap's peek is O(1). Raises EmptyQueueError if the queue is empty.

len(q)
    Number of entries. O(1).

How stability works: each entry is ordered by (key, seq), where seq comes
from a counter that only goes up. Python ints don't overflow, so no two
entries ever compare equal and the heap's own instability can't show.
"""

from itertools import count


class EmptyQueueError(IndexError):
    pass


class _Entry:
    __slots__ = ("key", "seq", "value")

    def __init__(self, key, seq, value):
        self.key, self.seq, self.value = key, seq, value

    def __lt__(self, other):
        if self.key < other.key:
            return True
        if other.key < self.key:
            return False
        return self.seq < other.seq          # value is never compared

    def __gt__(self, other): return other < self
    def __le__(self, other): return not other < self
    def __ge__(self, other): return not self < other
    def __eq__(self, other): return self.seq == other.seq   # seq is unique
    __hash__ = None


class StablePriorityQueue:
    def __init__(self, heap_factory):
        self._heap = heap_factory()
        self._seq = count()

    def push(self, key, value):
        self._heap.push(_Entry(key, next(self._seq), value))

    def pop(self):
        if len(self._heap) == 0:
            raise EmptyQueueError("pop from empty priority queue")
        e = self._heap.pop_min()
        return e.key, e.value

    def peek(self):
        if len(self._heap) == 0:
            raise EmptyQueueError("peek from empty priority queue")
        e = self._heap.peek()
        return e.key, e.value

    def __len__(self):
        return len(self._heap)
```

## Tests (`test_stable_pq.py`)

By default the tests run against a stand-in heap built on `heapq`. Set `PQ_HEAP=module:Class` to run the same tests against your real heap.

```python
import heapq, importlib, os, random, unittest
from stable_pq import StablePriorityQueue, EmptyQueueError


class _FakeHeap:
    """Stand-in min-heap. It is unstable for equal items, like a real heap."""
    def __init__(self): self._a = []
    def push(self, x): heapq.heappush(self._a, x)
    def pop_min(self): return heapq.heappop(self._a)
    def peek(self): return self._a[0]
    def __len__(self): return len(self._a)


def _heap_factory():
    spec = os.environ.get("PQ_HEAP")
    if not spec:
        return _FakeHeap
    mod, cls = spec.split(":")
    return getattr(importlib.import_module(mod), cls)


class Unorderable:
    def __lt__(self, o): raise AssertionError("value was compared")
    __gt__ = __le__ = __ge__ = __lt__


class StablePQTests(unittest.TestCase):
    def setUp(self):
        self.q = StablePriorityQueue(_heap_factory())

    def drain(self):
        out = []
        while len(self.q):
            out.append(self.q.pop())
        return out

    def test_empty(self):
        self.assertEqual(len(self.q), 0)
        with self.assertRaises(EmptyQueueError): self.q.pop()
        with self.assertRaises(EmptyQueueError): self.q.peek()
        with self.assertRaises(IndexError): self.q.pop()

    def test_orders_by_key(self):
        for k in [5, 1, 4, 2, 3]:
            self.q.push(k, str(k))
        self.assertEqual([k for k, _ in self.drain()], [1, 2, 3, 4, 5])

    def test_equal_keys_fifo(self):
        for i in range(50):
            self.q.push(0, i)
        self.assertEqual([v for _, v in self.drain()], list(range(50)))

    def test_fifo_across_interleaving(self):
        self.q.push(1, "a"); self.q.push(1, "b")
        self.assertEqual(self.q.pop(), (1, "a"))
        self.q.push(1, "c"); self.q.push(0, "z"); self.q.push(1, "d")
        self.assertEqual(self.drain(), [(0, "z"), (1, "b"), (1, "c"), (1, "d")])

    def test_values_never_compared(self):
        for k in [2, 1, 1, 2, 1]:
            self.q.push(k, Unorderable())
        self.assertEqual(len(self.drain()), 5)

    def test_equal_but_distinct_keys_keep_identity_and_order(self):
        self.q.push(1.0, "float"); self.q.push(1, "int")
        k1, v1 = self.q.pop(); k2, v2 = self.q.pop()
        self.assertEqual((v1, v2), ("float", "int"))
        self.assertIs(type(k1), float); self.assertIs(type(k2), int)

    def test_peek_matches_pop_and_does_not_remove(self):
        self.q.push(2, "x"); self.q.push(1, "y"); self.q.push(1, "z")
        self.assertEqual(self.q.peek(), (1, "y"))
        self.assertEqual(len(self.q), 3)
        self.assertEqual(self.q.pop(), (1, "y"))
        self.assertEqual(self.q.peek(), (1, "z"))

    def test_len_tracks_operations(self):
        for i in range(10): self.q.push(i % 3, i)
        self.assertEqual(len(self.q), 10)
        self.q.pop()
        self.assertEqual(len(self.q), 9)

    def test_randomised_against_stable_sort(self):
        rng = random.Random(1234)
        for _ in range(200):
            q = StablePriorityQueue(_heap_factory())
            model, out, expected, seq = [], [], [], 0
            for _ in range(rng.randint(0, 60)):
                if model and rng.random() < 0.35:
                    model.sort(key=lambda t: t[0])   # sorted() is stable
                    expected.append(model.pop(0))
                    out.append(q.pop())
                else:
                    k = rng.randint(0, 5)
                    model.append((k, seq)); q.push(k, seq); seq += 1
            model.sort(key=lambda t: t[0])
            expected += model
            while len(q): out.append(q.pop())
            self.assertEqual(out, expected)


if __name__ == "__main__":
    unittest.main()
```

## Notes

- **What the tests cover:** sorting by key, first-in-first-out order for equal keys (including when pushes and pops are mixed), values never being compared, original key objects being returned, `peek` agreeing with `pop`, the empty-queue error, and a randomised check against Python's stable `sorted`.
- **What the tests don't cover:** the O(log n) speed claims. They rely on the queue calling the heap exactly once per operation, which you can confirm by reading the code.
- **Running against the real heap:** `PQ_HEAP=yourpkg.heap:BinaryHeap python -m unittest test_stable_pq`. That checks my assumptions about how the heap works. If `push` takes a separate key, the tests will fail right away rather than give wrong results quietly.
