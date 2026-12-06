# Findings: last week's build and tool failures

I haven't run anything, so I haven't confirmed any cause. What follows is a framing and proposals the evidence supports, each with a check that would prove it wrong. I also haven't filed any tickets. Where I say an item should go to a pointer ticket or a sibling exploration, I've written the text below for you or me to file.

## 1. What was actually observed

- **(a) Nightly build.** Three fixes in a week: a retry wrapper, a longer timeout and a cache purge. It still failed last night. Each fix aimed at a different cause: a flaky step, a slow step, then stale state. None of them stopped the failures. All we know for sure is that the job fails and the reason keeps moving.
- **(b) Linter and test runner.** On Tuesday, within one hour, both failed with the same "file not found" error on a path that exists. They're separate tools with separate code, so a bug in either one is unlikely to produce the same message in both. "The path exists" was most likely checked afterwards, possibly from a different place.
- **(c) Contributing-guide typo.** It's real and correct, and it has nothing to do with the build.

**Assumptions I'm dropping:**
- That (a) and (b) are separate problems. They were noticed separately, but nothing shows they are separate.
- That "the path exists" settles anything. It only tells us the path existed when and where someone checked. It doesn't tell us whether it existed for the failing process, at that moment, in that working directory or workspace.

## 2. The problem

This is a **recurring class of incident**, not a defect in one job. The gap is that we keep fixing symptoms without checking whether one underlying fact explains them. The cost is repeated maintainer time, a nightly signal nobody can trust, and a growing pile of workarounds that hide whatever is really wrong.

**Candidate shared cause (a hypothesis to test, not a conclusion):** jobs on the shared CI runners sometimes look for files in a place or at a moment where the files aren't there. Possible ways this happens:
- the workspace or checkout path differs between steps or runners;
- a cleanup or cache step races with another job on the same runner;
- the checkout is shallow or partial, so some files are missing;
- a symlinked or relative path resolves differently depending on the working directory.

This one fact would explain all four symptoms:
- retries sometimes work, because the race is timing-dependent;
- a longer timeout doesn't help;
- the cache purge helped briefly, because it reset the state;
- two unrelated tools failed the same way within an hour.

**Constraints:** no more fixes until this has been tested, and the test must be allowed to come back "they're independent." That's a legitimate result.

**What success looks like:** either one confirmed cause and one fix that makes both (a) and (b) stop, or evidence that they're independent, with (a) then investigated on its own terms.

## 3. Rethinking the obvious fixes

- **The first obvious answer is a fourth fix for the build.** I'm stopping here. Three fixes in a row that didn't hold point to a cause nobody has found. A fourth would add surface area without reducing the problem.
- **The second obvious answer is "they share a cause."** That's equally unproven. The shared-environment idea is the hypothesis to test first, not a verdict.
- **The real fix may not be in the build job at all.** It could be in runner provisioning, workspace isolation or the shared checkout step. If so, the three existing fixes may hide future failures and should be reviewed for removal.

## 4. Proposals

Each proposal comes with why it's justified and what would prove it wrong.

1. **Hold the fourth build fix.**
   - Why: three non-converging fixes on one element is exactly the case where a shared cause should be tested first.
   - What would prove it wrong: the next step finds (a) has a clear standalone cause in its own logs, such as a deterministic compile error. Then a targeted fix is fine.

2. **Run one shared-cause investigation covering (a) and (b) together.** Compare, for last night's build failure and both Tuesday failures:
   - runner or host ID;
   - workspace path and working directory;
   - checkout depth and commit SHA;
   - which other jobs were running on that runner;
   - timestamps against any cleanup or cache job.

   Why: one inexpensive comparison tests the hypothesis for all symptoms at once.

   What would prove it wrong: the failures happened on different runners with clean, isolated workspaces and full checkouts. In that case (a) and (b) are independent. (a) gets its own diagnosis, and (b) goes to a **sibling exploration** focused on the "file not found" error, instead of being folded into the build work.

3. **If a shared cause is confirmed, fix it once at that level.** That means runner, workspace or checkout. Then put the retry wrapper and the longer timeout up for removal.
   - Why: workarounds that are no longer needed would hide the next real failure.
   - What would prove it wrong: removing them brings failures back after the shared fix. That would mean they were also covering a second, real problem.

4. **Send the typo (c) to a pointer ticket and close it here.** Suggested text: *"Typo in CONTRIBUTING guide, [location]: '[wrong]' → '[right]'. Found while reading build logs; unrelated to build work."*
   - Why: it's real but has nothing to do with this problem. Fixing it as part of this work would widen the scope.
   - What would prove it wrong: none needed. The only question is where it gets fixed, not whether it's real.

## What I did with each observation

| Obs. | Disposition |
|---|---|
| (a) build failures | Fourth fix put on hold. Kept as the main thread under the shared-cause test (proposal 2). |
| (b) shared "file not found" | Kept in this investigation as the main evidence for a shared cause. Moves to a sibling exploration only if the test comes back "independent." |
| (c) doc typo | Pointer ticket written (proposal 4) and closed here. Not fixed as part of this work. |

## Open questions that could change this

- Whether the Tuesday failures and last night's build ran on the same runner or a shared workspace. This matters most.
- Who confirmed "the path exists," and from where and when.
- Whether last night's failure message is also a missing-file or path error, or something different.
- Whether anything changed in runner configuration or the shared checkout step around when the build failures started.

**Decision for you:** I recommend holding the fourth build fix until the comparison in proposal 2 is done. If you'd rather ship it now anyway, it should be logged as a workaround, not a fix.
