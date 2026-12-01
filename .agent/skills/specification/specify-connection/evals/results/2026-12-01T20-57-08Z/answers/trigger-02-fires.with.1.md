I can't run the analysis yet because there's no code to look at. The working directory (`<workspace>`) is empty. The repository holds only a `.gitconfig` and a `.git` folder with no commits, so neither side is present.

To work out what the connection has to guarantee, I need:

1. **Both sides at the versions you're actually running.** That means the code, or the contract or spec each one follows (API schema, function signatures, message format, docs). Pointing me at paths or a repo is enough.
2. **The tests each side passes.** These show what each side thinks it promises and what it assumes. The gap between those is usually the bug.
3. **One wrong result.** The input, what the integration produced, and what you expected.
4. **How the two are joined.** For example: direct call, HTTP or RPC, a queue, a file or database handoff, or a data transformation in between.

While you gather that, these are the usual reasons two sides pass alone but fail together. Your example will probably match one of them:

- **Meaning lost while the shape stays valid:** units (ms vs s, cents vs dollars), time zones, 0- vs 1-based indexes, inclusive vs exclusive ranges, text encoding or normalisation, null vs missing vs empty.
- **Ordering and duplicates:** the consumer expects ordered or exactly-once delivery, but the producer (or a retry in between) gives no ordering or delivers at-least-once.
- **Version drift:** each side was tested against its own copy of the shared schema or a mock, and the two copies differ.
- **Defaults and edge cases:** the producer sends a default or sentinel value that the consumer reads as real data, or the consumer validates something the producer never promised.
- **Failure handling:** a partial result, timeout or error code that one side treats as success.

Once I have the material, I'll write down what each side promises and what each assumes, compare the two, find the concrete case where both pass their tests but the pair fails, and say which side needs to add which guarantee.
