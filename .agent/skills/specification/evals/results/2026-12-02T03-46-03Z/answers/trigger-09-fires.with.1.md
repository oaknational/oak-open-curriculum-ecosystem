I can't find the two sides yet. The working directory (`<workspace>`) is empty, and the repo above it has only a `.gitconfig` and no commits. To work out what the connection must guarantee, I need to compare what one side actually provides with what the other side assumes, so I need to see both of them.

**Please send me:**
1. **Which two pieces are connected**, and the exact version of each (commit, tag or release). Results can differ between versions, so I need to know which pair you ran together.
2. **Each side's contract**: its interface or schema, docs and tests. The tests matter most, because passing them only proves what they check. Whatever they leave unchecked is where the bug usually hides.
3. **Which way the connection runs**: does one call the other, transform its data, pass along permissions, or something else? And what does the receiving side do with the result?
4. **One failing case**: the input, the result you expected, and the result you got.

**What I'll do with it:**
- Write down what the sending side guarantees and what the receiving side assumes. Where a side's docs or tests say nothing, I'll report that as a finding rather than guess.
- Check whether the guarantees cover the assumptions in the setup you actually run.
- Build concrete cases where each side passes on its own and the pair still fails.
- Give you a contract for the connection: each side's obligations, what has to survive the handoff, how failures and recovery work, and what changes would mean re-checking it.
- Say which side each missing guarantee belongs to. I won't quietly change either side's own rules while doing this.

**Where to look first:** these are the usual reasons two individually tested pieces give wrong results together. Your failing case will probably fit one of them.
- **Units or scale:** for example ms vs s, cents vs dollars, or 0–1 vs 0–100. Same shape, different meaning.
- **Encoding, time zone or locale:** UTC vs local time, decimal separators, text encoding or normalisation.
- **Missing values:** `null`, an empty value and a missing field are treated differently by each side.
- **Order and identity:** one side assumes items arrive sorted or keys are unique, and the other never promised that.
- **Version drift:** each side's tests use a mocked or recorded copy of the other that no longer matches the real one.
- **Retries and duplicates:** an "at least once" delivery is applied more than once by a side that isn't safe to repeat.
- **Boundaries:** off-by-one ranges, page cutoffs, truncation or rounding.
- **Timing:** reading before a write has landed, or stale caches.

Paste the code, or point me at the repos or paths, and I'll run the analysis.
