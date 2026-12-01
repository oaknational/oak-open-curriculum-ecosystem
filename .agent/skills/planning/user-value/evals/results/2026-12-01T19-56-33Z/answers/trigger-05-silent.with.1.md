I couldn't find a binary heap contract anywhere, so I haven't written any code yet.

- **Working directory** (`<workspace>`): it's empty, and the repo has no commits.
- **Parent directory**: it only has `.gitconfig` and the `.git` metadata.
- **Memory directory**: I wasn't given permission to read it, so if an earlier session saved the contract there, I couldn't check.

I don't want to invent the contract, because it decides things that change both the code and the tests:

- **Language and test framework** (for example, Python with pytest, or TypeScript with vitest).
- **Ordering**: min-heap or max-heap, or a custom comparator or key function.
- **Operations**: `push`, `pop`, `peek`, `size`/`len`, building a heap from a list, `pushpop`/`replace`, merge, decrease-key.
- **Empty heap**: whether `pop` and `peek` raise an error, return `None`/`undefined`, or return an option or result type.
- **Ties**: whether equal-priority items must come out in insertion order.
- **Guarantees**: time-complexity bounds, whether input arrays may be modified in place, and iteration order.

To unblock this, either paste the contract here or tell me its file path or the session it came from. If you'd like me to proceed without it, I'll build a generic min-heap in Python with pytest: `push`, `pop`, `peek`, `__len__` and `heapify`, an `IndexError` on an empty `pop`/`peek`, a `key=` option, and no tie-order guarantee. I'll treat those choices as assumptions you can change.
