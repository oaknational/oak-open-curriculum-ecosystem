I can't start the seam analysis yet because there's nothing to analyse. The working directory (`<workspace>`) is empty. The repo above it has no commits and only holds a `.gitconfig`. I found no code, tests, specs or logs for either side.

The method needs both endpoints identified before it can compare them. I'm not going to invent two systems and a likely bug, because the result would read like a real diagnosis without being one.

**What I need from you (paths or pasted text is fine):**

1. **The two sides.** Which component produces the data and which one uses it, each at a specific version (commit, tag or file).
2. **What each side's contract says.** Their specs, interface definitions or schemas. The tests count too, since a test shows what that side believes it must do.
3. **How they're joined.** Is it a function call, an HTTP or RPC request, a message queue, a file or database handoff, or a data conversion?
4. **The wrong result.** A concrete input, what you expected, and what you got. Logs or a failing integration test are ideal.

**What I'll check once I have them.** When each side passes its own tests and the combination still gives wrong answers, the cause is usually something the two sides assume differently and neither test covers:

- **Meaning:** units, time zones and epochs, currency or decimal precision, 0- vs 1-based indexes, inclusive vs exclusive ranges, text encoding, what null, empty or missing means, enum values, and how IDs are matched up. Data can pass the schema and still mean something different on each side.
- **Ordering and timing:** whether order is preserved, whether retries can apply an effect twice, whether updates can arrive in the wrong order or a reader can see stale data.
- **Versions:** a producer and consumer version pair that was never tested together, or defaults that differ between them.
- **Failure:** partial results, timeouts or errors treated as empty, cancellation.
- **Each side's tests using its own fake of the other**, so neither test ever checks what the other side really sends or expects.

**What you'll get back:**
- A written contract for the connection, covering what each side must guarantee or may assume.
- A verdict on whether the two fit: they do, they do under named conditions, they don't, or the material can't decide it.
- The specific failing cases I tried.
- The evidence that's still missing.
- Each missing guarantee assigned to the side that should own it.
