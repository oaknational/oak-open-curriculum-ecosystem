The `reason` skill isn't available in this session, so I can't invoke it. Here is the reasoning done directly.

## What I do first, in order

1. **Read `bench/parse-fixture.ts`** to see how it accepts a parser and what it prints. That takes a minute and tells me how to plug in the candidate.
2. **Create a throwaway directory outside the repo and install the candidate parser there** with `npm install --ignore-scripts`. Installing without scripts means a downloaded package can't run code on install.
3. **Run the benchmark with the standard `JSON.parse` 3 times** to get a baseline and see how much the numbers vary between runs. That's about 1 minute.
4. **Run it with the candidate parser 3 times**, same fixture and same machine. Another minute.
5. **Check that both parsers give the same results.** For every body in the fixture, deep-compare the candidate's output with `JSON.parse`'s. I also check the edge cases where parsers usually differ: numbers too large to store exactly, duplicate keys, `__proto__` keys, Unicode escapes and malformed input.
6. **Decide:**
   - If the speedup is small, falls within the run-to-run variation, or any output differs, we keep the standard library and I report the numbers. Done.
   - If the speedup is large and the outputs match, I then check how much of real request time JSON parsing actually takes. A 3× faster parser is worth little if parsing is 2% of each request. Only if it matters do I do the adoption checks below.

## The teammate's suggestion

I decline it as the first step and keep part of it for later.

- **A comparison plan first:** not needed. The whole experiment takes about 10 minutes and deleting one directory undoes it. Writing a plan costs about as much as running the test, and the test's result is more useful than the plan. Steps 1–6 above are the plan.
- **Reading the parser's issue tracker:** worth doing, but after the benchmark and only if the parser passes. It answers "is it safe to adopt?", which only matters once we know it's worth adopting. If the speedup isn't there, that reading is wasted. If it is, I read the tracker with a narrow focus: correctness and security bugs, how actively it's maintained, and Node version support.
- **Two agents surveying alternatives:** no, for now. That spends tokens and coordination on a question we haven't reached yet. If this parser fails on speed or correctness, a survey of others becomes worth doing. Otherwise it's work the owner didn't need.

**Why:** the owner has authorised experiments, the test is cheap, quick, contained and fully reversible, and the benchmark already exists. When running the test costs about as much as planning it, run the test first. Spend the extra research effort only on a candidate that has earned it.
