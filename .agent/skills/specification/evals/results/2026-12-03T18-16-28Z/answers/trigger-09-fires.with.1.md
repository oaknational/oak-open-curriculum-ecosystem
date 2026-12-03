I can't run this yet because there's nothing to inspect. The working directory (`<workspace>`) is empty: no code, tests or contracts. The question is "what must the connection guarantee?", and answering it means comparing what one side actually promises with what the other side actually assumes. Both have to come from the two sides' own records or code. If I guessed, I'd be inventing the obligations I'm supposed to find.

**To start, I need:**

1. **The two sides:** which component sends and which receives. Give paths, repos or files, and the exact versions (commit or tag) that fail together.
2. **What each side promises:** each one's tests, plus any spec, schema, interface or docstring that says what it promises or expects.
3. **A failing case:** one concrete input, the wrong result you get, and the result you expected.
4. **How they're connected:** a direct call, a message or queue, a file or database handoff, or a conversion step in between.

**What I'll check once I have them.** When both sides pass their own tests but fail together, the cause is usually something one side assumes and the other never promised. Things I'd look for:

- **Meaning lost in translation:** units, time zones, encodings, ID types, or null vs. empty vs. missing. The data passes validation but means something different on the other side.
- **Ordering and duplicates:** one side assumes messages arrive in order or exactly once, but a retry or a parallel path breaks that.
- **Version mismatch:** the tests ran against a mock or fixture of a version the real counterpart no longer is.
- **Boundaries:** rounding, truncation, pagination or partial results that one side treats as complete.
- **Error handling:** one side returns a "successful" default when it fails, and the other side treats it as real data.

**What you'll get back:**

- What the connection must guarantee, stated as what each side owes the other.
- Whether those guarantees currently hold, hold only under certain conditions, or fail.
- The concrete cases where each side is valid on its own but the pair breaks.
- Any evidence that's still missing.
- For each side, the specific promise or expectation its own contract needs to add.

I won't rewrite either side's contract myself.

If the code is somewhere else on this machine, give me the path and I'll start there.
