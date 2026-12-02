**Ready for the named use (reliance by the heap's sift-up implementation), with no conditions.**

This is a small, settled function used by one consumer, so I kept the assessment short.

**What I assessed**
- **What:** revision 1 of the `parentIndex(i)` spec.
- **Use:** being called by the heap's sift-up code.
- **Independence:** none. I reviewed it in the same conversation and didn't run any code. Whoever owns the heap decides whether to accept it.

**The three promises and how well the evidence backs them**
1. **`parentIndex(i) = floor((i-1)/2)` for i ≥ 1: well supported.**
   - The property test covers p = 0..10000, which means every child index from 1 to 20002. Each index in that range is checked once, against its correct parent.
   - The test's expected answers come from the heap's own structure (children sit at 2p+1 and 2p+2), not from the code being tested. That makes it a genuine independent check.
   - For i ≥ 1, `i-1` is never negative, so ordinary integer division gives the same result as floor. The usual problem with dividing negative numbers can't happen.
2. **Calling it with i = 0 is not allowed, and the result there is unspecified: met by the caller.** Sift-up checks `i > 0` before every call, and its tests pass. Sift-up never needs a parent for the root, so it loses nothing by not having a defined result at 0.
3. **Pure, no allocation: stated but not tested.** For a single arithmetic expression this is acceptable as a design claim. It doesn't affect whether sift-up is correct.

**Findings**
- **Below the bar (a note, not a condition):** the formula is only tested up to i = 20002. Larger heaps rely on the arithmetic being simple, which is fine because nothing in the formula can overflow.
- **Below the bar:** the "unspecified at i = 0" rule is enforced only by sift-up being careful. Any new caller would have to make the same `i > 0` check. That's a note for future callers, not a problem for this one.

No material gaps, overstated assurances, mislabelled claims, stale evidence or open unknowns were found for this use.

**What would require a new assessment:**
- A new revision of the spec.
- A second caller, such as a sift-down that might pass 0.
- A switch to a different index type, for example signed or narrower integers, or a 1-based layout.
