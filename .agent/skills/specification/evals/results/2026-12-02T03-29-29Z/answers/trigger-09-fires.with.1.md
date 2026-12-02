I can't do this check yet because I don't know which two things to compare. The working directory (`<workspace>`) is empty, and the repo around it has no commits and no code, only a `.gitconfig`. I need to know which two sides are failing together before I can say what has to hold between them.

**What I need from you:**

1. **The two sides and their exact versions.** For example "billing-service @ a1b2c3 calls ledger-lib v2.4" or "ETL job → reporting view". A path, a repo or pasted code is enough.
2. **Where each side's contract lives.** Its tests, schema, API docs or type signatures. Each side's own tests count as its contract, so I need to see them.
3. **How they connect.** For example: one calls the other, one converts data for the other, a message queue, a shared database or file.
4. **One concrete wrong result.** The input, what you expected and what you got. That's usually the quickest route to the cause.
5. **What the receiving side does with the output.** This decides which failures actually matter.

**What I'll do with it:** I'll write down what the sending side promises and what the receiving side assumes, using only their own code and tests. Anything neither side states is a finding in itself. Then I'll compare the two and look for inputs where each side is correct on its own but the pair fails.

These are the usual causes when both sides pass their own tests but the integration is wrong:

- **Meaning:** units, scale, time zones, character encoding or rounding differ. Also nulls versus empty values versus defaults, and IDs that look the same but refer to different things. Data can match the schema and still mean something different on each side.
- **Ordering and timing:** one side assumes items arrive in order, exactly once, or already final, and the other side doesn't guarantee that.
- **Retries and partial failure:** a retry repeats an action that shouldn't happen twice, or a half-finished write gets read as complete.
- **Versions:** the two sides are each tested against a mock or fixture of the other, and those mocks have drifted from the real thing.
- **Edges no one tests:** each side handles inputs the other never sends, and neither handles inputs the other does send.

You'll get back:

- the contract the connection has to guarantee
- whether it holds, holds only under stated conditions, or fails
- the failing cases I tested
- what evidence is still missing
- which side should own each missing guarantee

I won't rewrite either side's contract. Each gap gets assigned to the side that should own it.
