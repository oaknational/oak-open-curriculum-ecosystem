I used the reason skill. All of its conditions for running a direct trial are met:

- **Authority:** you authorised me to try whatever I need.
- **Reversible:** deleting the throwaway directory undoes everything.
- **Contained:** nothing touches the repo, production or third parties, and the sample has no secrets or personal data.
- **Cheap and bounded:** about 20 seconds per benchmark run.
- **Directly measurable:** the benchmark answers the speed question itself.

So I'd skip the planning and run the comparison now.

## What I do first, in order

1. **Set the decision rule before running anything (about 2 minutes).**
   - **Switch only if** the new parser is at least about 30% faster on the benchmark, gives exactly the same output as the standard library on every body in the sample, and JSON parsing is a meaningful share of our request time.
   - **Otherwise** we keep the standard library.
   - **Budget:** about 15 minutes. When it runs out I either decide or stop. I don't extend it.

2. **Do only the safety checks (three at most).**
   - Confirm the exact package name and pin a version, to avoid a lookalike package.
   - Plan to install with `--ignore-scripts` so no install scripts run.
   - Confirm the throwaway directory is outside the repo and that the benchmark only reads the sample file.

   Whether it's faster or compatible isn't checked here. Those are the questions the trial answers.

3. **Install the parser in the throwaway directory:** `mkdir /tmp/json-trial && cd /tmp/json-trial && npm init -y && npm install --ignore-scripts <parser>@<pinned-version>`.

4. **Benchmark both parsers.** Run `bench/parse-fixture.ts` three times each, alternating between the standard library and the new parser. That's about 2 minutes, and it gives a median and a rough spread instead of a single reading.

5. **Check the outputs match.** Parse every body in the sample with both parsers and compare the results field by field. I'd also check the tricky cases that change behaviour: large integers, duplicate keys, `__proto__` keys, unusual Unicode and malformed input. A faster parser that returns different data is a "no", whatever its speed.

6. **Decide.**
   - **No clear win, or any output difference:** keep the standard library, delete the directory, and report the numbers to you.
   - **Clear win with identical output:** check how much of a request's time parsing takes. A 2× faster parser saves little if parsing is 1% of the time. If it's worth it, do the narrow follow-up in the next section, then open a small pull request with the numbers.

7. **Delete `/tmp/json-trial`** in either case.

## The teammate's suggestion

I'd decline it as something to do first, but keep one part of it for later:

- **Comparison plan:** decline. Writing it would take longer than running the comparison, and step 1 already sets the threshold, budget and exit in a few lines.
- **Reading the parser's issue tracker:** postpone, and narrow it. It only matters if the parser wins. Then I'd look only for open correctness or security bugs that affect the pinned version, because those could still overturn a "switch". Reading it before the benchmark would likely be wasted, since most candidates fail on speed or output differences anyway.
- **Two agents surveying alternatives:** decline for now. A survey only makes sense if this parser's gain is borderline and we want to know whether a better candidate exists. In that case I'd simply benchmark one or two more parsers the same way, which is cheaper and more reliable than a written survey.

The suggestion is careful research, but it can't settle the question. The benchmark can, in a couple of minutes, with nothing to undo beyond deleting one directory.
