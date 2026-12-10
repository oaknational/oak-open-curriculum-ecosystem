I've laid this out as a delivery plan, using the planning skill's structure. There's no repository, so I haven't written a plan file. It's a sketch, and it stays one until you approve it.

# Delivery plan: stable priority queue for the scheduler

**Status:** sketch, not yet approved.

## Goal
The scheduler's dispatch loop always gets the most urgent job next. Jobs with the same priority run in the order they arrived, so none is starved or reordered.

## Who uses it and what they get
- **The dispatch loop**, which pushes on job arrival and pops on each tick. Every pop gives a predictable answer, and each call costs O(log n), so tick time grows slowly as the backlog grows.
- **Developers working on the scheduler** can rely on one simple rule: lowest priority first, then first in, first out.

## How it works
- Store the items in a binary min-heap. Each entry is `(priority, seq, payload)`.
- `seq` comes from a counter owned by the queue. It goes up by one on every push and is never reset or reused.
- Entries compare by priority first, then by `seq`. Equal priorities therefore come out in push order, which makes the queue stable.
- Because the counter keeps rising across pops, first-in-first-out still holds when pushes and pops are interleaved.
- Every `seq` is unique, so two payloads are never compared. Payloads don't need to support ordering.
- A heap gives O(log n) for push and pop. In Python that's `heapq.heappush` and `heapq.heappop` on a list, which is the simplest choice and costs nothing in quality.
- If `pop` is called on an empty heap, it raises `EmptyQueue`, a dedicated exception class defined alongside the queue. The empty-heap error never leaks out.

## Interface
- `push(priority, payload) -> None`
- `pop() -> (priority, payload)`: raises `EmptyQueue` when the queue is empty
- `class EmptyQueue(Exception)`

I'd also add `__len__`, because a dispatch loop usually needs to check for emptiness without paying for an exception. It's optional; leave it out if the loop only ever pops and catches the error.

## Acceptance criteria and how each is checked
All four are checked automatically by the existing tests.

| Criterion | Test |
|---|---|
| Pop returns the item with the lowest priority | `test_pop_lowest_priority` |
| Equal priorities come out in push order | `test_equal_priorities_fifo` |
| Push order holds when pushes and pops are interleaved | `test_interleaved_push_pop_keeps_fifo` |
| Pop on an empty queue raises `EmptyQueue` | `test_empty_pop_raises` |
| Push and pop are O(log n) | Covered by the heap design, not measured by any test (see below) |

**On the O(log n) row:** none of the four tests measures complexity. The guarantee comes from the design (one `heappush` or `heappop` per call, with no scans), and review is what confirms it. If you want a test for it, the next step would be a benchmark that counts comparisons as n doubles. I don't recommend adding one now.

## Out of scope
- Changing a queued item's priority, removing an item, or peeking.
- Thread safety. The contract has one consumer, the dispatch loop. If several threads ever push, put a lock in the caller or add a follow-up.
- Bounded capacity and persistence.
- Checking that priorities can be compared with each other (for example, rejecting NaN). Priorities are assumed to be mutually comparable.

## Work steps
This is a single change, one PR.
1. Add `EmptyQueue` and `StablePriorityQueue`: the heap list plus a counter from `itertools.count()`, with `push`, `pop` and optionally `__len__`.
2. Run the four acceptance tests and confirm they pass.
3. In review, confirm that each operation makes exactly one heap call and that the counter is never reset.

There are no earlier review findings to account for.

If you approve it as written, implementation is the three steps above.
