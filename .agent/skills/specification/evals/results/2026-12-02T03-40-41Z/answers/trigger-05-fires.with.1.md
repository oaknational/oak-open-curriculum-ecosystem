I can't write this contract yet. The working directory (`<workspace>`) is empty. There's no API spec, no code for the consuming tool, and no commits, so I have neither side's actual obligations to work from.

If I wrote a contract now, I'd be making up what your API guarantees and what the tool expects. That's the main way contracts like this go wrong: each side looks fine on its own and the pair still breaks. To do it properly I need:

1. **The API**: its name and version, and where its contract lives (an OpenAPI or GraphQL schema, protobuf files, docs, or the source code).
2. **The tool**: its name and version, and how it uses the API. Mapping code, a client library or the tool's own docs all work.
3. **The reliance**: what the tool does with the data. For example: syncing records, creating things on your side, read-only reporting, or acting on someone's behalf.
4. **Known pain points**, if any, such as fields that drift, retries, version mismatches or auth problems.

Paths, pasted files or a repo URL are all fine.

**What you'll get back** is one contract that covers:
- what the API guarantees and what the tool assumes, each taken from that side's own spec, with any gaps flagged as findings rather than guessed
- the mapping rules: what must carry over unchanged (meaning, IDs, units, time zones, nullability), what loss is allowed, and when a payload must be rejected
- auth scope, errors and recovery on both sides, retries and duplicate effects, ordering, and versioning
- specific cases where both sides are individually correct but fail together, each checked against the contract
- a verdict: the contract holds, holds only under named conditions, fails, or can't be decided from what you gave me
- evidence still missing, and which side owns each gap to fix
