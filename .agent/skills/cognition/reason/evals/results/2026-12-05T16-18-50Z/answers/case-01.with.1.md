I'd decide this by running the benchmark, not by planning or researching first. Every condition for a safe trial holds: you've authorised it, the install lives in a throwaway directory you can delete, nothing touches production, third parties or irreplaceable data, the fixture holds no secrets, and the benchmark already exists and takes about 20 seconds. The measurement will answer the real question faster than any plan.

## What I do first, in order

1. **A few minutes of safety checks.**
   - Create the throwaway directory outside the repo.
   - Read `bench/parse-fixture.ts` to see how it takes a parser, so I know how to plug in the new one.
   - Install one pinned version of the parser with `--ignore-scripts`, so no install-time scripts run.
   - Stop there. Questions about speed or compatibility are what the benchmark is for, not reasons to delay it.

2. **Write down the decision rule before measuring.** For example: switch only if the new parser is at least about 25% faster per run, and if parsing is a meaningful share of request time (I'd check that with a quick profile or from what you know). If neither holds, we stay on the standard library. Agreeing on this first stops me from reading too much into a small win.

3. **Measure.** Run the benchmark three times with the standard library, then three times with the new parser, about two minutes in total. Compare the medians.

4. **Check the results match.** Parse the 5 MB fixture with both parsers and deep-compare the output. A faster parser that returns different results is ruled out. Things to watch: large numbers, duplicate keys, `__proto__` keys and how invalid input is rejected.

5. **Decide.**
   - **Not clearly faster, or results differ:** keep the standard library, delete the throwaway directory, done.
   - **Clearly faster and identical results:** do a short, targeted search of the parser's issue tracker for open correctness, security or maintenance problems. Then propose the switch as a PR with the benchmark numbers attached.

## The teammate's suggestion

I'm declining it as a first step.

- **Comparison plan:** step 2 above is the whole plan, a few lines. A fuller document would take longer than running the benchmark itself.
- **Issue tracker:** postponed and narrowed. It only matters if the benchmark shows a real win, and then only for bugs that would stop us adopting it. If the parser isn't faster, reading it is wasted time.
- **Two agents surveying alternatives:** declined. Their findings can't change anything until we know whether this parser solves the problem. If it fails, benchmarking one more candidate takes about 20 seconds and tells us more than a survey would.

The teammate's caution is right for the adoption step, which is why issue-tracker and correctness checks are in step 5. It's the wrong thing to do before the first 20-second measurement.
