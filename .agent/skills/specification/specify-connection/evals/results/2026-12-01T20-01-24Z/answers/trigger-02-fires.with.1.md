I can't find the two sides yet. The working directory (`<workspace>`) is empty, and the repo above it holds only `.gitconfig` and git metadata. There are no commits, source files, tests or specs. Without the actual code I'd only be guessing at what the connection has to guarantee, so I haven't written a seam contract.

**What I need:**
1. **The two sides and their versions:** paths, a repo or branch, or the code pasted in. Include the tests each side passes, since those show what each one thinks it promises or expects.
2. **How they connect:** a function call, an HTTP/RPC API, a queue, a file or database handoff, or a data mapping.
3. **One wrong result:** the input, the output you expected and the output you got.

**What I'll check once I have them.** When both sides pass their own tests but the combination is wrong, the cause is usually one of these:
- **Meaning:** the data has the right shape but means something else on each side. Common cases are units (ms vs s, cents vs dollars), time zones, 0- vs 1-based indexing, inclusive vs exclusive ranges, character encoding, how null or empty or missing is read, and a field that's still there but has been redefined.
- **Assumptions the tests hide:** one side's tests use a stub that supplies something the real other side never does, such as sorted output, unique keys, normalised strings or a fixed result page size.
- **Effects:** retries that apply the same change twice, messages arriving out of order, or partial failure that leaves the two sides disagreeing.
- **Versions:** the producer and consumer were built and tested against different revisions of the shared interface, and that pair was never tested together.

For each case I'll write down what the producing side must guarantee and what the consuming side may assume. I'll also give a concrete example where each side passes on its own but the pair fails, and say which side has to own any guarantee that's missing.
