## What I do first, in order

1. **Two quick safety checks, a few minutes at most.**
   - Install outside the repo: `mkdir /tmp/jsonbench && cd /tmp/jsonbench && npm install <parser> --ignore-scripts`. Running no install scripts means nothing executes before I've looked at it.
   - Confirm I have the exact package name. A typo could pull in a look-alike malicious package.
   - The fixture has no secrets or personal data, and nothing touches production or third parties, so no other check is needed.

2. **Write down the decision rule before measuring.**
   - Switch only if the parser is at least 1.5× faster on the fixture, produces identical output, and the time saved matters in real use.
   - Otherwise stay on the standard library.
   - Writing this first stops me from reading too much into whatever number comes back.

3. **Run `bench/parse-fixture.ts` with the standard library to get a baseline.** I run it three times (about 1 minute), because one run can be noisy.

4. **Run it three times with the new parser**, loaded from the throwaway directory by path. Each run takes about 20 seconds.

5. **Check that the output matches.** In the same session, I parse the fixture with both parsers and deep-compare the results. I pay particular attention to:
   - large numbers and BigInt precision
   - duplicate keys
   - `__proto__` keys
   - unicode escapes
   - error behaviour on malformed bodies

   Speed is no use if the output is wrong.

6. **Check whether the saving matters.** I convert the time saved per MB into time per request at our request sizes and volumes. If parsing is only a tiny share of request time, even a 3× speedup isn't worth adding a dependency.

7. **Decide using the rule from step 2, then delete `/tmp/jsonbench`.**

The whole thing takes about 10–15 minutes and touches nothing in the repo.

## The teammate's suggestion

I'm turning it down as a first step, and doing parts of it later only if the results call for them.

- **Comparison plan:** Not needed. The benchmark already exists, the trial takes a minute and is fully reversible, and the decision rule in step 2 is the only plan it needs. Writing a plan would take longer than the trial.
- **Two agents surveying alternatives:** Not now. That only helps if this parser loses or the gain is marginal and we still want more speed. Even then it would be a short, time-limited survey, and any options would go through the same 20-second benchmark.
- **Reading the issue tracker:** Not now, but this one does have a place. Trying the parser is easy to undo; making it a production dependency is not. If the benchmark shows a real win, I'll do a short, targeted read before recommending the switch. I'd look for open correctness or security bugs, how well it's maintained, and how much breaks between versions. It's the one piece of research that could still change the answer after a good result. Doing it before the benchmark would be wasted effort if the parser isn't actually faster on our data.

**Why:** the trial is authorised, contained, time-limited and easy to undo. Measuring with the real benchmark on real request bodies settles speed and correctness more cheaply than any amount of reading about them.
