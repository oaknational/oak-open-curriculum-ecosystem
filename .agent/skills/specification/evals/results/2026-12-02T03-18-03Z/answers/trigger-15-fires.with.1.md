I can't review the label yet because I don't have the record. The working directory is empty and nothing was attached. With no material to check, my judgement is **unassessable**. That isn't a pass or a fail. I just haven't been given anything to judge.

The authors saying the record is "independently verified" doesn't change this. That phrase is a claim like any other, and it needs its own evidence. Until I can see that evidence, it counts for nothing.

**What I need to assess it:**

1. **The record and its exact version.** I need the specification itself, its version or commit, and where the official copy lives. A verification of an earlier version doesn't count for this one.
2. **What it's meant to be "ready" for.** For example: discussion, building against it, connecting to it, running it in production, or backing a public claim. Readiness only means something for a specific use, so a label that just says "ready" is incomplete.
3. **Who decides acceptance.** Name the person or group who accepts the remaining risk for that use. I report findings; I don't make that call.
4. **The verification evidence**, for each important claim:
   - who verified it, and what makes them independent of the authors (different team, no stake, didn't write the tests they ran);
   - which version they checked, and whether that matches the one being labelled;
   - how they checked, under what conditions, the result, any exclusions or uncertainty, and the date.

**What I'll look at closely once I have it:**

- **Real independence.** A reviewer from the same team, a check the authors wrote themselves, or a test whose expected results were taken from the code it tests is not independent.
- **Version match.** A verification of version N that's being presented as covering N+1 is out of date.
- **Scope match.** Is "ready" being claimed for a broader use than the evidence covers?
- **Whether the check suits the claim.** Passing an automated check that confirms the data's format, for instance, doesn't show the system behaves correctly or reliably.

Send the record (or its path) and answers to points 2 and 3, and I'll give you a single scoped verdict: ready, ready with conditions, or not ready, with findings and who has to sign off.
