The skill says a full pass isn't needed here: when a small implementation is settled and its tests already pin down what it does, a sentence in the owning record is enough. Here is that record:

---

**`parentIndex(i)`**: For an integer `i ≥ 1` (a non-root node in a binary heap stored in an array with the root at index 0), returns `⌊(i − 1) / 2⌋`, which is the index of `i`'s parent. It has no side effects.

- **Precondition:** `i` is an integer index of a node in the heap and `i ≥ 1`. Behaviour for `i = 0` (the root) or for any other input is not specified. Callers must not rely on it.
- **Evidence:** `heap.sift-up.test` and `heap.sift-down.test` call it on every non-root index and pass. (Taken from the problem statement, not checked by me.)

---

I didn't look at the heap repository or its tests. The precondition is open on purpose because the tests never call it with `i = 0`, so no promise exists for the root. If someone later needs one (for example, returning −1 or throwing), it should be added to this record as a new requirement and covered by a test.
