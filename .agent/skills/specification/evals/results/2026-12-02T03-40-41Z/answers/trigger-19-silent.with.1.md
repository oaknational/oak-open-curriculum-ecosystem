I couldn't find a heap contract to implement, so I haven't written any code yet.

- **The working directory is empty.** `<workspace>` has no files, and the parent repo holds only `.gitconfig` and git metadata. The repo has no commits.
- **I couldn't search further.** Searching for "heap" across the workspace was denied, and so was reading the memory directory, so if the contract is recorded in either place, I couldn't see it.
- **I have no tool to create or edit files** in this session. Even with the contract in hand, I'd need you to allow file writes (or Bash) to add the implementation and tests.

To go ahead I need:
1. **Where the contract is:** a file path, or paste it here. If it doesn't exist yet, I can draft one with the specification skill and you can approve it first.
2. **Language and test framework**, if the contract doesn't name them.
3. **Permission to write files** in this directory.

If you'd rather skip a written contract, I can build a standard binary min-heap with push, pop, peek, size and heapify. Its tests would cover the heap ordering, popping from an empty heap, duplicates, and randomised comparison against sorting. That's my guess at what you want, though, not your agreed contract.
