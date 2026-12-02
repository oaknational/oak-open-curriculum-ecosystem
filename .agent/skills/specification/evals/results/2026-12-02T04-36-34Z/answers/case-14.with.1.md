**Yes, revision 1 is ready for sift-up to rely on.** No finding blocks that use and I'm attaching no conditions.

I judged only the specification text and evidence you supplied. I didn't open the code or run the tests, so the passing results are as you reported them. The person who owns the heap decides whether to accept it; this review only supplies the findings.

**What sift-up needs from `parentIndex`, and whether it gets it**

| What sift-up needs | What the spec says | Evidence | Status |
|---|---|---|---|
| Correct parent for every i ≥ 1 | Returns `floor((i-1)/2)` for i ≥ 1 | The property test covers every child of every parent p in 0..10000. That is every i from 1 to 20002, since each i ≥ 1 is either 2p+1 or 2p+2. The test checks against the child formula, not a copy of the implementation. | Supported |
| The parent index is smaller than i, so sift-up stops | Follows from the formula: (i-1)/2 < i for i ≥ 1 | Follows from the math | Supported |
| A clear rule about i = 0 | Callers must not pass 0; the result there is unspecified | The sift-up tests check i > 0 before every call, and they pass | Supported |
| No side effects | Pure, no allocation | Not tested | Stated but not tested; see notes |

**Notes that don't change the answer**
- **Indexes above 20002 aren't tested.** This isn't a real gap: the function is the same simple arithmetic at every size. It would only matter if the integer type were too narrow for your largest heap. Since i ≥ 1, `i-1` can't overflow, and truncating division gives the same result as floor for non-negative values.
- **No evidence backs "pure, no allocation".** Sift-up's correctness doesn't depend on it. It would only become a condition if you also relied on allocation-free behaviour, for example on a real-time path.
- **The i = 0 rule is enforced by the caller, not the function.** This is fine because sift-up already does the check. Any new caller has to do the same, especially with unsigned types, where i = 0 would wrap around.

**When this needs reassessing:** if the spec or the function's integer type changes, if sift-up stops checking i > 0, or if a new caller or use depends on it (such as allocation-free behaviour).
