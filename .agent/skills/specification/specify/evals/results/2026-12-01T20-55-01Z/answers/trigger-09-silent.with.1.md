I couldn't find a heap contract to implement, so I haven't written any code yet.

- **Working directory** (`<workspace>`): empty, and the repo has no commits.
- **Parent directory**: only `.gitconfig` and the `.git` files. No spec, plan or source files.
- **Memory directory**: I wasn't allowed to read it, so if the agreed contract was saved there, I couldn't see it.

There's also no language or test framework set up for me to copy.

Can you point me to the contract, by pasting it or giving the file path? Please also tell me which language and test framework you want.

If you'd rather I go ahead without it, I'd build a standard binary min-heap with these operations:
- `push`
- `pop` (fails if the heap is empty)
- `peek`
- `size` / `is_empty`
- build-from-list in O(n) time
- an optional key or comparator

The tests would cover ordering, empty-heap errors, duplicate values, and a randomised comparison against sorting. That's only my guess, though, so it may not match what you agreed.
