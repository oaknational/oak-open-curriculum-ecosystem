# Findings: the nightly build, the Tuesday "file not found" failures, and the guide typo

I couldn't run anything. Everything below comes from reasoning over your observations. I didn't open any tickets or explorations; where I say one should be opened, that's a proposal for you to act on.

## The short version

**I would not open the fourth cure on the build job.** Three different fixes (a retry wrapper, a longer timeout, a cache purge) haven't held, and that pattern is the signal itself. Each fix treats a different symptom: flakiness, slowness, stale state. When three unrelated fixes each seem to work for a while and the job fails again, the likely cause is one underlying fact that none of them touched. A fourth fix would most likely buy one more quiet night and hide that fact for longer.

## Problem frame

The real question isn't "how do we stop the nightly build failing?" It's "is something about how jobs find and resolve their working files unreliable?"

The observations that carry this frame:

- **(a)** Three different fixes on one job, and none of them held.
- **(b)** Two tools with nothing in common failed with the same error, on a path that exists, within one hour. Two separate bugs producing the same false error in the same hour is unlikely. Something shared sat under both of them at that time: the workspace, the checkout location, the working directory, a mount, or a cache.
- Your own estate history fits this pattern. On 2026-09-01, two tools failing the same way traced back to one fact: where the PR's head lived.

**Hypothesis (not a conclusion):** (a) and (b) have one cause, probably in how files are resolved (the path, the checkout, or workspace state) or in contention on shared state. That fits the evidence:
- A cache purge would help for a while, then the problem would come back.
- A retry would sometimes succeed, so the failures look intermittent.
- A longer timeout would occasionally let a slow resolve finish.

The two failures may still turn out to be independent. That is a valid outcome, and the test below is designed to show it either way.

## What changed in my thinking

- **Before:** (a) was a flaky job, (b) was a separate oddity, and (c) was a quick fix. **After:** (a) and (b) are one candidate problem, and (c) has nothing to do with it.
- I started out preparing a fourth fix. A fourth fix on the same job is now the warning sign, not the plan.
- The "file not found" message is probably misleading. When a path exists and a tool says it doesn't, the useful question is "from where, and when, was the tool looking?"

## What I did with each observation (proposed)

| Obs | What to do with it | Why |
|---|---|---|
| **(a) Build job** | **Hold the fourth fix.** Make the job the main subject of a shared-cause test (below). | Three failed fixes in a row means the problem is framed wrong, not that one more fix is needed. |
| **(b) Linter + test runner** | **Keep in this exploration, as the key evidence.** Don't fix either tool separately. If the shared-cause test comes back negative, move (b) out into a **sibling exploration** of its own. | It's the strongest clue to what might sit under (a). Fixing each tool separately would add more patches on top of the same unknown. |
| **(c) Contributing-guide typo** | **Open a pointer ticket and close it here.** | The typo is real and worth fixing, but it has nothing to do with this question. Folding it into this work is how investigations sprawl. A one-line ticket keeps it from being lost. |

## Proposed next steps

1. **Compare the runtime context of the build failure with the Tuesday failures.** For each one, collect the working directory, checkout path or ref, which runner or workspace it used, the cache state, and anything else running at the same time.
   - *Why:* a shared cause has to show up as shared context.
   - *What would disprove it:* the contexts share nothing beyond being "CI". Then treat (a) and (b) as independent, move (b) out, and the build job gets a single, well-understood fix rather than a fourth guess.

2. **Inside a failing run, log the resolved absolute path and whether the file exists at the moment of failure.**
   - *Why:* this separates "the path is wrong" (it resolves somewhere else) from "the file isn't there yet or anymore" (timing, a cache, cleanup).
   - *What would disprove it:* the path resolves correctly and the file is present, yet the error still fires. Then the cause is in the tool's own I/O, not path resolution, and the hypothesis needs reworking.

3. **Before any fix to the build job, look at what the last three fixes actually changed.** Check the failure timestamps before and after each one.
   - *Why:* if each fix "worked" only for a similar stretch of time, that points to an external cause (a cache filling up, workspace reuse, a dependency) rather than the fixes themselves.
   - *What would disprove it:* last night's failure looks different from the earlier ones (a new error or a new step). Then it may be a new, separate fault, and the shared-cause story weakens.

**Exit criterion:** this ends when step 1 and step 2 both give a clear yes or no. If they don't, the question is framed wrong and I'd come back to you rather than run a third round.

## Open evidence that could change this

- Whether the Tuesday failures and any of the build failures ran on the **same runner or workspace**, or **at overlapping times**. This is the single most decisive fact.
- Last night's **actual error text**. If it's also "file not found", the shared-cause case gets much stronger.
- Whether anything changed around the time the trouble started, such as a CI image, checkout settings, or a repo move. That could be the shared cause, or it could rule it out.
