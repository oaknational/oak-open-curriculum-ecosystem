I couldn't find a settled heap contract, so I haven't written any code.

- **The working directory is empty.** `<workspace>` has no files.
- **No mention of a heap anywhere.** I searched the whole home directory for "heap" and got no results, so there's no spec, plan or earlier draft.
- **I couldn't check saved memory.** Permission to read the memory directory was denied, so if the contract was agreed in an earlier session, I can't see it.

To go ahead, I need the contract itself. Either:

1. **Paste it or point me to where it lives.** That could be a file path, another repo or branch, or a document.
2. **Confirm the details so I can write it up and implement it.** Specifically:
   - **Language and test framework** (for example Python with pytest, TypeScript with vitest, Rust with built-in tests).
   - **Ordering:** min-heap, max-heap, or a custom comparator or key function.
   - **Operations:** `push`, `pop`, `peek`, `len`/`size`, `is_empty`, plus any of `heapify`/build-from-iterable, `pushpop`/`replace`, `decrease_key`, `merge`, iteration.
   - **Empty-heap behaviour:** what `pop` and `peek` do on an empty heap (throw a specific error, return `None`/`null`, or return an Option/Result).
   - **Ties:** whether equal-priority items must come out in insertion order (stable) or in any order.
   - **Complexity guarantees:** for example O(log n) push and pop, O(n) heapify.
   - **Mutability:** whether the heap changes in place and whether building from input copies it.

If you'd like me to fill in sensible defaults instead, say so. I'd propose them as a short written contract for you to confirm before implementing, since you referred to it as already settled.
