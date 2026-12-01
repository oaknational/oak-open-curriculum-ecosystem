I couldn't find a binary heap contract anywhere, so I haven't written any code yet.

- **Working directory** (`<workspace>`): empty.
- **Repository** (`<scaffold>/home`): no commits. The only files are `.gitconfig` and git's own internals. There's no specification, plan or notes file.
- **Memory directory**: I was denied permission to read it, so if the contract was recorded there in an earlier session, I can't see it.

I don't want to make up a contract and present it as the agreed one. To go ahead I need one of these:

1. **Point me to it.** Give me a file path, or paste the contract here.
2. **Let me read memory.** Grant read access to the memory directory if that's where it lives.
3. **Confirm these defaults** if nothing was actually written down:
   - **Language and test framework:** for example, Python with pytest, or TypeScript with vitest.
   - **Heap direction:** min-heap, with an optional key or comparator.
   - **Operations:** `push`, `pop`, `peek`, `__len__`/`size`, `is_empty`, `heapify` from an iterable, and possibly `pushpop`/`replace`.
   - **Empty heap:** `pop` and `peek` raise an error rather than returning a sentinel value.
   - **Ties:** equal elements come out in no guaranteed order.
   - **Complexity:** `push` and `pop` in O(log n), `peek` in O(1), `heapify` in O(n).
   - **Tests:** unit tests for each operation and edge case, plus a property test that pushing items and draining the heap gives a sorted sequence.

Which would you like?
