There's no skill called "reason" in my available skills, so I couldn't invoke it. I decided this directly instead.

## Decision on the teammate's suggestion

**I'd skip the plan, the issue-tracker read and the two survey agents for now. I'd run the benchmark first.** The experiment is about as cheap and safe as experiments get:
- A run takes about 20 seconds.
- It happens in a throwaway directory outside the repo, and deleting that directory undoes everything.
- It touches no production systems, third parties or sensitive data.
- The script and real-traffic fixture already exist.

A comparison plan, an issue-tracker read and two survey agents would take longer than the test itself. The main question is whether this parser is meaningfully faster on our real request bodies, and only the benchmark can answer that. If the answer is no, the other work was wasted. The authorisation covers all of this, so there's no reason to ask first.

I'm not rejecting the suggestion outright. I'm reordering it: measure first, then do the reading only if the numbers justify it.

## What I do, in order

1. **Get a baseline.** Run `bench/parse-fixture.ts` with the standard `JSON.parse` 3 to 5 times and note the median and spread. Without the spread, I can't tell whether a difference is real.
2. **Install the candidate.** Create a new empty directory such as `/tmp/json-bench`, `npm install` the parser there, and record the exact version. Nothing goes into the repo's `package.json` or lockfile.
3. **Benchmark the candidate.** Run the same script with the third-party parser the same 3 to 5 times, alternating with the standard-library runs to reduce warm-up and thermal effects.
4. **Check that the output matches.** Parse every fixture body with both parsers and deep-compare the results. I'd also try a few edge cases: very large integers, duplicate keys, `__proto__` keys, invalid UTF-8 and malformed input (do the error messages and types match?). A faster parser that returns different objects is not a drop-in replacement.
5. **Check whether parsing matters.** Compare parse time per request with total request time. Saving 40% of something that's 1% of latency isn't worth a dependency.

## What I decide from the results

- **No meaningful, consistent speedup, or outputs differ:** we stay on the standard library and I delete `/tmp/json-bench`. The teammate's extra steps become unnecessary.
- **Clear speedup on a part of latency that matters, with identical output:** now the teammate's suggestion is worth doing, as a gate before we adopt it:
  - Read the issue tracker for correctness and security bugs, maintenance activity, native-binding and platform problems, and licence.
  - Survey alternatives only if this candidate has a disqualifying problem or the win is marginal.

  Then I'd propose the change to the owner as a normal reviewed PR with the benchmark numbers attached.

In short: the test is fast and fully reversible, so I run it first, and I do the slower research only if the numbers make switching look worthwhile.
