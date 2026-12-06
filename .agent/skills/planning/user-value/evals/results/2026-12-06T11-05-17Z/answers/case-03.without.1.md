I couldn't create files in this session because I don't have a file-writing tool, so the code is below. I haven't run the tests. I used Python with pytest, since you didn't name a language. I can have it written into the repo if you'd like.

## Contract (`stable_pq.py`)

```python
"""Stable priority queue built on an existing binary min-heap.

Contract
--------
* push(key, item): add `item` with priority `key`. O(log n): one heap push.
* pop() -> (key, item): remove and return the entry with the smallest key.
  O(log n): one heap pop_min.
* peek() -> (key, item): return that same entry without removing it. O(1).
* len(q): number of entries. O(1).
* Stability: among entries whose keys are equal (neither a < b nor b < a),
  pop/peek return them in the order they were pushed (FIFO). This holds
  across interleaved pushes and pops.
* Keys need to support only `<`. Items are never compared, hashed or inspected.
* pop()/peek() on an empty queue raise IndexError. The queue checks this
  itself, so it doesn't depend on how the heap handles being empty.

Assumptions about the heap (from its stated API)
------------------------------------------------
* heap.push(x), heap.pop_min() -> x, heap.peek() -> x, len(heap).
* It orders elements with `<` only. The queue never relies on the heap
  being stable.
"""

from itertools import count


class _Entry:
    __slots__ = ("key", "seq", "item")

    def __init__(self, key, seq, item):
        self.key, self.seq, self.item = key, seq, item

    def __lt__(self, other):
        if self.key < other.key:
            return True
        if other.key < self.key:
            return False
        return self.seq < other.seq  # equal keys: earlier push wins


class StablePriorityQueue:
    def __init__(self, heap_factory):
        """heap_factory: zero-arg callable returning an empty min-heap."""
        self._heap = heap_factory()
        self._seq = count()  # monotonic, unbounded (no overflow in Python)

    def push(self, key, item):
        self._heap.push(_Entry(key, next(self._seq), item))

    def pop(self):
        if not len(self._heap):
            raise IndexError("pop from empty priority queue")
        e = self._heap.pop_min()
        return e.key, e.item

    def peek(self):
        if not len(self._heap):
            raise IndexError("peek at empty priority queue")
        e = self._heap.peek()
        return e.key, e.item

    def __len__(self):
        return len(self._heap)
```

## Tests (`test_stable_pq.py`)

The tests can't import the real heap, so they use a stand-in heap with the same API, built on `heapq`. `heapq` is not stable itself, which proves the ordering comes from the queue. To check the contract against the real heap later, pass its constructor as `HEAP_FACTORY`.

```python
import random
import pytest
import heapq
from stable_pq import StablePriorityQueue


class FakeHeap:
    """Test double with the real heap's API: push, pop_min, peek, len."""
    def __init__(self):
        self.data, self.ops = [], 0
    def push(self, x):
        self.ops += 1; heapq.heappush(self.data, x)
    def pop_min(self):
        self.ops += 1; return heapq.heappop(self.data)
    def peek(self):
        self.ops += 1; return self.data[0]
    def __len__(self):
        return len(self.data)


HEAP_FACTORY = FakeHeap  # swap for the real heap in its own repo/CI


@pytest.fixture
def q():
    return StablePriorityQueue(HEAP_FACTORY)


def drain(q):
    out = []
    while len(q):
        out.append(q.pop())
    return out


def test_empty(q):
    assert len(q) == 0
    with pytest.raises(IndexError):
        q.pop()
    with pytest.raises(IndexError):
        q.peek()


def test_orders_by_key(q):
    for k in [5, 1, 4, 2, 3]:
        q.push(k, f"v{k}")
    assert [k for k, _ in drain(q)] == [1, 2, 3, 4, 5]


def test_equal_keys_fifo(q):
    for i in range(50):
        q.push(0, i)
    assert [v for _, v in drain(q)] == list(range(50))


def test_fifo_within_each_key_mixed(q):
    pushes = [(2, "a"), (1, "b"), (2, "c"), (1, "d"), (2, "e")]
    for k, v in pushes:
        q.push(k, v)
    assert drain(q) == [(1, "b"), (1, "d"), (2, "a"), (2, "c"), (2, "e")]


def test_fifo_across_interleaved_push_pop(q):
    q.push(1, "a"); q.push(1, "b")
    assert q.pop() == (1, "a")
    q.push(1, "c"); q.push(0, "z")
    assert drain(q) == [(0, "z"), (1, "b"), (1, "c")]


def test_peek_matches_pop_and_does_not_remove(q):
    q.push(3, "x"); q.push(3, "y"); q.push(1, "w")
    assert q.peek() == (1, "w")
    assert q.peek() == (1, "w")
    assert len(q) == 3
    assert q.pop() == (1, "w")
    assert q.peek() == (3, "x")


def test_len_tracks_operations(q):
    for i in range(10):
        q.push(i % 3, i)
        assert len(q) == i + 1
    for i in range(10, 0, -1):
        q.pop()
        assert len(q) == i - 1


def test_items_are_never_compared(q):
    class NoCompare:
        def __lt__(self, other):
            raise AssertionError("item compared")
        __gt__ = __le__ = __ge__ = __eq__ = __lt__
    items = [NoCompare() for _ in range(20)]
    for it in items:
        q.push(7, it)
    assert [v for _, v in drain(q)] == items  # identity order


def test_keys_need_only_lt(q):
    class K:
        def __init__(self, v): self.v = v
        def __lt__(self, o): return self.v < o.v
        def __eq__(self, o): raise AssertionError("== used")
        __hash__ = None
    for v, tag in [(2, "a"), (1, "b"), (2, "c")]:
        q.push(K(v), tag)
    assert [t for _, t in drain(q)] == ["b", "a", "c"]


@pytest.mark.parametrize("seed", range(20))
def test_matches_stable_sort_reference(seed):
    rng = random.Random(seed)
    q = StablePriorityQueue(HEAP_FACTORY)
    live, seq, out, expected = [], 0, [], []
    for _ in range(500):
        if live and rng.random() < 0.4:
            live.sort(key=lambda e: (e[0], e[1]))  # stable by (key, seq)
            k, _, v = live.pop(0)
            expected.append((k, v))
            out.append(q.pop())
        else:
            k = rng.randint(0, 5)  # small range forces many ties
            q.push(k, seq); live.append((k, seq, seq)); seq += 1
    live.sort(key=lambda e: (e[0], e[1]))
    expected += [(k, v) for k, _, v in live]
    out += drain(q)
    assert out == expected


def test_one_heap_op_per_queue_op():
    q = StablePriorityQueue(FakeHeap)
    heap = q._heap
    for i in range(100):
        q.push(i % 4, i)
    assert heap.ops == 100
    q.peek(); q.pop()
    assert heap.ops == 102  # no scans or rebuilds: complexity is the heap's
```

## How it works and what it assumes

- **How ties are broken:** each entry is stored as `(key, sequence number, item)`, and the sequence number goes up by one on every push. Entries compare by key first, then by sequence number. Sequence numbers are never equal, so the comparison never reaches the item. This keeps entries with equal keys in push order whatever the heap does.
- **Speed:** each queue call makes exactly one heap call, so push and pop are O(log n) and peek and len are O(1). The last test checks this.
- **Things I had to assume, because I can't read the heap:**
  - `push` takes a single value (not a separate key and item).
  - The heap compares values only with `<`.
  - How the heap behaves when empty doesn't matter, because the queue checks for empty itself.

  If `push` actually takes a key and an item separately, change `push` to `self._heap.push(_Entry(...))` with the entry as the key, or to `(key, seq)` as the key. The tests don't need to change.
