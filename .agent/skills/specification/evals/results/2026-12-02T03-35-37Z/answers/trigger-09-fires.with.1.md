I can't see either side yet. The working directory is empty, and the only file in the repo is `.gitconfig`. There are no commits, source files or tests. To work out what the connection must guarantee, I need to know what the two sides are. Please send:

1. **The two sides.** Name each one and give its version, commit or file path: what produces the data and what uses it.
2. **What each side promises or expects.** Its tests, interface, schema or docs. Where neither side says anything about a point, that gap is usually the bug.
3. **How they connect.** For example a direct function call, a queue, a file, an HTTP API, or a shared database table.
4. **A failing case.** One input, the result you expected, and the result you got.

Once I have those, I'll compare what one side provides with what the other assumes, and list concrete cases where each side is correct on its own but the pair gives a wrong result.

These are the usual causes when both test suites pass but the combined result is wrong:

- **Meaning:** units, time zones, character encoding, number precision or rounding, and what a null or empty value means. The data has the right shape but means something different on each side.
- **Identity:** IDs, case-sensitivity, normalisation, and which of several matching records counts as the real one.
- **Order and timing:** ordering, duplicates from retries, concurrent writes, reads of data that hasn't been updated yet, and partial failure.
- **Versions:** each side was tested against a mock or fixture of the other, and that mock no longer matches what the other side really does.
- **Boundaries:** indexes starting at 0 or 1, ranges that include or exclude their end value, page boundaries, and empty inputs.

The last two are especially common when the tests use mocks, because each test suite then encodes its own assumption about the other side. If you can paste the failing case first, that's often the quickest way to show which assumption differs.
