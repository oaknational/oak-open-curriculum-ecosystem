I can't write this contract yet. The working directory (`<workspace>`) is empty: there's no API definition, schema, code, tests or notes about the consuming tool. A contract written now would be invented obligations with nothing behind them, and neither side should rely on that.

**What I need, in order of importance:**

1. **The two ends.** Which API is this (an OpenAPI/GraphQL/protobuf file, a route file, or a link), and which tool consumes it (a CLI, a sync job, a vendor integration)? Point me to wherever they live.
2. **What the tool relies on.** The main operation where things must line up, e.g. "the tool pulls `/orders` every 5 minutes and maps them to its own `Job` records."
3. **Who controls each end.** Do you own the tool, or is it third-party and fixed? That decides whose side has to adapt.
4. **What you'll use the contract for:** discussion, implementing one side, or something both teams sign off on before integrating.

**What you'll get once I have those:**

- One worked example where the mapping succeeds, plus the cases most likely to break it: a field missing or null, an enum value the tool doesn't know, a partial page or timeout, a stale record, a version change.
- A mapping table: API field → tool field → transformation → who guarantees it.
- What each side owes, including how errors are handled and how breaking changes are announced.
- What stays unspecified, meaning what neither side may rely on (ordering, undocumented fields, timing).
- A way to check each obligation, such as fixture-based tests on both sides, with expected results that don't come from either implementation.

If both ends turn out to be defined already, the question becomes whether they fit together. In that case I'd run a compatibility check between the two definitions instead of writing a new contract.
