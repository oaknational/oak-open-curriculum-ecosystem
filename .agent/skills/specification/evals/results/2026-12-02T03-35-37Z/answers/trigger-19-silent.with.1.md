I couldn't start because I can't find the heap contract you're referring to. Here's what I checked:

- **The working directory (`cwd`)** is empty. It has no source files, specs or tests.
- **The parent repo** has no commits. The only file in it is an untracked `.gitconfig`.
- **The memory directory**, where notes from an earlier session might be, gave a permission error when I tried to read it.

Since the contract is described as "settled," I don't want to guess what it says and pick the wrong one. Could you give me one of these?

1. **The contract**, pasted here or as a file path. The main things I need are:
   - min-heap or max-heap, or a custom comparator
   - which operations it has (for example push, pop, peek, size, heapify, decrease-key, merge)
   - what happens when you pop or peek an empty heap
   - whether ties must come out in a stable order
   - any complexity bounds
2. **The language and test framework** you want (for example Python with pytest, TypeScript with vitest, or Rust with `cargo test`).
3. **Where it should go**, if not `cwd`.

If you'd rather I just choose, I'll write a generic binary min-heap in Python with an optional key function. It would have push, pop, peek, `__len__` and heapify, raise `IndexError` when you pop or peek an empty heap, make no promise about the order of equal items, and come with pytest tests, including property tests that check results against `sorted()`. Say the word and I'll go ahead.
