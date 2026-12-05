The `reason` skill isn't among the skills available to me, so I can't invoke it. I've worked through the decision directly instead.

## Decision on the teammate's suggestion

**I'd decline most of it and run the benchmark first.** The real question is whether the parser is meaningfully faster on our own traffic, and only a measurement answers that. The measurement costs about a minute. It's fully reversible (delete the throwaway directory). It touches nothing in production, no third parties and no sensitive data, and you've authorised it. A written plan, a read through the issue tracker and two agents surveying alternatives would each take longer than the experiment. None of them can tell us the speedup on our payloads.

- **Comparison plan:** skip it. The bench script already is the plan.
- **Survey of alternatives by two agents:** skip it for now. If this parser doesn't help, alternatives are worth surveying. If it does help, we have a candidate already.
- **Issue tracker:** postpone, don't drop it. It doesn't matter for deciding whether to switch on speed. It does matter before I'd recommend adopting the parser, to check for correctness bugs, security issues and whether it's still maintained. So I only read it if the benchmark shows a gain worth having.

## What I do, in order

1. **Get a baseline.** Run `bench/parse-fixture.ts` with the standard `JSON.parse` three times, so I can see how much results vary between runs.
2. **Install the parser outside the repo.** In a new, empty throwaway directory, run `npm install <parser> --ignore-scripts`. Using `--ignore-scripts` means no install-time code runs. Nothing changes in the repo's `package.json` or lockfile.
3. **Benchmark the candidate.** Point the bench script at the installed parser (by path, as an argument) and run it three times, alternating with the standard-library runs so things like CPU temperature don't skew the comparison.
4. **Check correctness on the same data.** Parse the fixture with both parsers and deep-compare the results. I'd look specifically at large integers and number precision, duplicate keys, `__proto__` keys, Unicode escapes, and whether invalid input is rejected the same way. A faster parser that returns different results is disqualified.
5. **Decide:**
   - If the speedup is small, inside the run-to-run variation, or tiny compared to total request latency: **don't switch.** Report the numbers and delete the throwaway directory.
   - If the speedup is large and the outputs match: read the issue tracker and check maintenance and licence, then recommend switching. I'd make the change as a small, separate PR with the benchmark numbers attached.

This takes about two minutes of benchmark runs in total. I'd bring in the teammate's further steps only if the results justify them.
