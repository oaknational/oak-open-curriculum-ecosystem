# Findings: nightly build failures and the 'file not found' errors

**Bottom line:** I have not opened a fourth cure on the build job. Three cures have stacked on it and it still fails. That pattern means we should first check whether one underlying fault explains all of it. Observation (b) is the main clue for that check. The typo goes to its own ticket.

I couldn't run anything, so everything below is a hypothesis with a test attached. None of it is a confirmed cause.

## 1. What was actually observed

- **(a)** The nightly build has had three cures: a retry wrapper, a longer timeout and a cache purge. It failed again last night. Each cure assumed a different cause (flakiness, slowness, a stale cache). None of them held, which suggests none of them hit the real cause.
- **(b)** On Tuesday, the linter and the test runner both reported "file not found" within one hour. The path was the same in both, and the file does exist. Two unrelated tools failing the same way at the same time points to something they share: the filesystem, the workspace, the checkout or the working directory. It doesn't point to either tool.
- **(c)** The contributing guide has a typo. It's real, and it has nothing to do with the build.

**What I assumed at first and have now changed:** I had treated (a) as "the build job is flaky" and (b) as a separate oddity. I no longer assume they're separate. I also don't assume they're linked; checking that is the next job.

## 2. The problem

The question isn't "what fixes the nightly build?" It's this: **is there one fault in the shared environment (checkout, workspace path, mount, cache location or working directory) that makes files the tools need briefly invisible or stale?**

If there is, it would explain every symptom so far:
- retries sometimes succeed, because the file shows up later;
- longer timeouts sometimes help, for the same reason;
- purging the cache helps for a while, because a stale reference gets removed and then comes back;
- the "file not found" errors in (b) are the same fault showing up directly.

**Who it affects:** anyone who relies on CI results. Each cure that half-works also hides the real signal a bit more.

**What success looks like:** we know the cause, the build passes with no new workaround, and we can decide whether the three existing cures can be removed.

## 3. Rethinking the obvious answers

- **"Add a fourth cure"** is the obvious first answer, and the record shows it doesn't work. Each fix so far has treated a symptom.
- **"They obviously share a cause"** is the second obvious answer, and I'm not accepting it without a test. It's quite possible they're unrelated. For example, (b) could be a one-off from someone's local setup, and (a) could have a cause specific to the nightly job.
- **The cures could also be part of the problem.** The retry wrapper and the longer timeout may now be hiding the failure, or changing when it appears.

## 4. Proposed next steps

| # | Step | Why | What would rule it out |
|---|---|---|---|
| 1 | **Hold the fourth cure** until step 2 is done. | Three stacked cures that haven't held mean we should test for a shared cause before adding more. | If step 2 shows (a) and (b) are unrelated *and* last night's failure has a clear separate cause, then a targeted fix for that cause is fine. |
| 2 | **Compare the failures.** For last night's build and the Tuesday failures, line up the exact error messages, file paths, working directories, runner or host, and checkout or workspace setup. | This is the cheapest test of whether they share a cause. | If last night's error isn't a missing or stale file, or the two runs had nothing in common (different host, path setup and checkout method), the shared-cause idea is weakened and (b) goes to a separate exploration. |
| 3 | If they do share something, **find out where the path points when the tools run**: symlinks, mounts, which checkout or branch is active, whether the cache key refers to a path that moves. | The two earlier cases where this check came back positive both turned out to be about where the code under test actually lived. | If the path resolves to the same place on every run, failing and passing alike, this explanation is ruled out. |
| 4 | Once the cause is found, **check whether each of the three existing cures is still needed.** | Cures that hide the problem make it harder to see. | If removing a cure brings back a failure that has a different, separate cause, keep that cure. |

**When to stop:** we've either confirmed a shared cause and have a fix for it, or confirmed the failures are unrelated and handed each one to the right place. If two rounds of comparison don't settle it, the question is probably framed wrongly. In that case it should come back to you rather than going round a third time.

## 5. What I did with each observation

- **(a) Nightly build:** kept in this exploration. The fourth cure is **on hold** pending step 2.
- **(b) Linter and test runner errors:** kept here **for now**, because it's the main evidence for a shared cause. If step 2 shows it's unrelated, I'll move it to its own **sibling exploration** and close it here, not try to fix it as part of the build work.
- **(c) Contributing-guide typo:** real but irrelevant to this, so it goes to a **pointer ticket** and is closed here. I couldn't run anything, so I've only drafted the ticket, not filed it: *"Typo in contributing guide at [location]; found while reading build logs; no link to build issues."* Please file it, or tell me to.

## 6. What could change this

- What last night's failure actually said. If it was a timeout or a network error rather than a missing or stale file, the shared-cause explanation is much weaker.
- Whether Tuesday's failures happened on CI or on someone's machine.
- Anything that changed in the checkout, workspace or runner setup around the time the build trouble started.
