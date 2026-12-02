I can't run the seam analysis yet because I don't have the two sides. The working directory (`<workspace>`) is empty, and the repo above it holds only a `.gitconfig` and has no commits. There's no code, contracts, tests or failing output to look at.

This is a question about whether two separately specified parts work together. To answer it I need to know exactly what each side promises and what each side assumes. Guessing would just produce a generic checklist. Please send:

1. **Both sides and their versions:** the producer and consumer (services, modules, a library and its caller, a pipeline stage), at the exact commit or version that fails.
2. **What each side's tests check:** their test suites or specs. When both suites pass, the bug is usually in an assumption that neither suite covers.
3. **The wrong result:** the input, what you expected and what you got. One concrete failing case is often enough to pin it down.
4. **How they're connected:** a direct call, HTTP or RPC, a queue, a shared file or database, or a data transformation. Also include any adapter or serializer in between, since that's often where meaning gets lost.

A path, a repo URL or pasted code is enough to start.

With that, I'll go through the points where two correct sides most often fail together:
- **Meaning and units:** timezones, encodings, IDs, null versus missing, and whether indexes start at 0 or 1. Data can pass schema checks and still mean something different on the other side.
- **Ordering and concurrency:** the consumer assumes an order or a consistent snapshot that the producer never guaranteed.
- **Retries:** a retry repeats a side effect because an operation the consumer treats as safe to repeat isn't.
- **Partial failure:** an empty or partial result is read as a valid answer.
- **Version mismatch:** the two sides were each tested against different versions of the other.

What you'll get back:
- what the connection must guarantee, including what each side supplies and assumes
- whether those match
- the concrete cases where each side is valid but the pair fails
- the missing promise, assigned to the side that should own it
