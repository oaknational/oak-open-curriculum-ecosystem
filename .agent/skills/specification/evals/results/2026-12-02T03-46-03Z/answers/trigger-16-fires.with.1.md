**Short answer: no, not by default.** Evidence from the previous revision tells you how that revision behaved. It only counts for the current one if you can show the change didn't touch anything the tests depend on.

**What I could check:** nothing. The working directory is empty and the repo has no commits, so I have no specification, no diff between the two revisions, and no test results. From what's here I can't judge this case either way.

**When old evidence can still count (all three must hold):**

1. **The diff doesn't reach what was tested.** Old results stay valid only if the changes are outside the tested code and everything it depends on: libraries, config, schemas, environment and data. If you can't show that, the evidence is stale.
2. **Nothing around the tests changed.** The fixtures, the "expected" values the tests compare against, the test environment and the conditions they ran under should be the same. Check especially for expected values that were generated from the old code: those can still pass while hiding a behaviour change.
3. **The intended use hasn't changed.** If this revision is meant for new users, more load, a new environment or a stronger claim, the old evidence never covered that use.

**What to do:**
- **Cheapest and strongest:** re-run the suite on the current revision. That makes the question go away.
- **If re-running is expensive:** list each claim the old evidence supports, check it against the diff, and label it either "carried forward, unaffected because …" or "stale, needs re-running". Anything you can't justify gets re-run.
- **Either way:** the decision to rely on carried-forward evidence belongs to whoever is accountable for the release, not to the test author or a reviewer.

If you share the two revision IDs (or the diff), the test results, and what you want to rely on this revision for (merge, deploy, a customer claim), I can go through it claim by claim and tell you whether it's ready, ready with conditions, or not ready.
