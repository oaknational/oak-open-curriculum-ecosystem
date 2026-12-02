I couldn't find a heap contract, so I haven't written any code.

- **Working directory** (`<workspace>`): empty.
- **Repo root** (`<scaffold>/home`): only `.gitconfig` and git metadata. There are no commits, specs or source files.
- **Memory directory**: I wasn't allowed to read it, so I couldn't check for notes from an earlier session.

I could guess at a typical heap interface, but that wouldn't be the contract you settled on. To go ahead, I need one of these:

1. **Where the contract is.** A file path, a pasted spec, or a branch or repo I should pull from.
2. **Or the key decisions, if it was only agreed in conversation:**
   - **Language and test framework:** for example, Python with pytest, or TypeScript with vitest.
   - **Ordering:** min-heap, max-heap or a custom comparator, and whether ties must come out in insertion order.
   - **Operations:** for example `push`, `pop`, `peek`, `size`/`len`, `heapify` from an iterable, `decrease_key`/`update`, `remove`, `merge`.
   - **Error behaviour:** what `pop` and `peek` do on an empty heap (raise a specific error, return a sentinel, or return an option type).
   - **Complexity guarantees:** whether the tests should check them.
   - **Mutation rules:** whether iteration is allowed, and whether changing the heap during iteration must be detected.

If you send the spec or answer these, I'll write the implementation and a test suite that checks each clause of the contract.
