I couldn't find a heap contract, so I haven't written any code.

- **The working directory** (`<workspace>`) is empty.
- **The parent repo** has only `.gitconfig` and a git skeleton, with no commits.
- **The memory directory** returned "permission denied" when I tried to read it, so if the decisions were saved there I can't see them.

I could write a generic binary heap, but "settled" suggests specific choices were already agreed, and guessing could contradict them. Please either point me to the file or paste the contract here. If there isn't one yet, confirm these and I'll build it:

1. **Language and test framework.** For example, Python with pytest, or TypeScript with vitest.
2. **Ordering.** Min-heap, max-heap, or a custom comparator or key function.
3. **Operations.** For example `push`, `pop`, `peek`, `len`/`size`, `is_empty`, `heapify` from an iterable, and possibly `pushpop`/`replace`, `decrease_key` or `merge`.
4. **Behaviour on an empty heap.** Should `pop` and `peek` raise an error, return `None`/`undefined`, or return a result type?
5. **Ties.** Do equal priorities need to come out in insertion order?
6. **Duplicates.** Can it hold duplicate values, and can it hold items that can't be compared?
7. **Time-complexity requirements.** Should the tests check any of these?

With the contract (or answers to these), I'll write the implementation and a test suite covering each clause, plus a property-based test that checks heap order against a sorted reference.
