This is a small, settled function that already has passing tests, so it only needs a short record:

---

**`parentIndex(i)`** — returns the index of node `i`'s parent in an array-backed binary heap whose root is at index 0.

- **Precondition:** `i` is an integer and `i ≥ 1` (not the root).
- **Returns:** `⌊(i − 1) / 2⌋`. This is the inverse of the child rule: the children of node `p` are at `2p + 1` and `2p + 2`. For any `i ≥ 1`, the result `r` satisfies `0 ≤ r < i`.
- **Pure:** depends only on `i` and does not read or change the heap.
- **Not specified:** what happens when `i = 0`, or when `i` is negative or not an integer. Callers must not rely on any particular result.
- **Evidence:** `heap.sift-up.test` and `heap.sift-down.test` call it on every non-root index, and both pass.

---

I wrote this from your description alone and didn't open any files. I left the root case unspecified on purpose: the tests never call `parentIndex(0)`, and nothing in your description says what it should do.
