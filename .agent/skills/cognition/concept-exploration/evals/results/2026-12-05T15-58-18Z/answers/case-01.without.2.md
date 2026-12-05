# Findings: nightly build, the Tuesday "file not found" errors, and a docs typo

I couldn't run anything, so this comes from reasoning about the observations, not from new evidence. I haven't filed any tickets or made any changes. Where I say what I "did," I mean the decision I made and the content I've drafted for you.

## Summary

I didn't open the fourth cure. Three cures that each failed to stop the problem suggest we've been fixing symptoms rather than the cause. The Tuesday incident points to a cause that probably isn't in the build job at all.

## (a) The nightly build: three cures, failed again

**What I see:** A retry wrapper, a longer timeout and a cache purge each target a different suspected cause: a flaky step, a slow step and stale state. None of them stuck. When fixes for three different causes all fail, the likely explanation is that none of those was the cause. Each cure also hides evidence. Retries mask intermittent errors, and longer timeouts stretch out the time before a failure shows.

**What I did:** I stopped before opening cure #4. A fourth cure would have the same weakness: it would be another guess, and it would add more noise on top of the real signal.

**What I'd suggest instead:**
- Collect the actual error from each recent failed night and check whether it's the same error every time.
- Check whether any of those failures is a "file not found" or similar path error, which would link it to (b).
- Consider removing the retry wrapper, or logging every retry, so the first error stays visible.

## (b) Linter and test runner both hit "file not found" on a real path, within one hour

**What I see:** This is the most important observation of the three. The two tools share no code. When both fail on the same path in the same hour, the problem is most likely in something they share rather than in either tool. Candidates include:
- a filesystem or mount that is flaky or briefly unavailable (network storage, a container volume)
- a workspace being cleaned or recreated while jobs run, for example by a concurrent job or a cleanup cron
- a symlink, path-resolution or working-directory difference in the shared runner
- disk or inode exhaustion, or the host itself

If the nightly build runs on the same runners or storage, this is a strong candidate for the cause behind (a). That would also explain why build-level cures haven't worked.

**What I did:** I treated this as work that belongs outside the build job, because it affects the shared environment and not one tool. I'd route it through the **sibling-exploration process**, scoped as: "Two unrelated tools got 'file not found' on an existing path within one hour on Tuesday. Investigate the shared runner, storage and workspace layer. Check for overlap with the nightly build failures." I haven't opened it yet. That's your call, or I can do it once you confirm.

**Unknowns:** I'm assuming the tools share infrastructure. I haven't confirmed it. I also don't know whether the path existed at the moment of failure or only when someone checked afterwards.

## (c) Typo in the contributing guide

**What I see:** It's a real error, but it has nothing to do with the build.

**What I did:** I kept it out of this work so it doesn't mix into the investigation or into any build-related change. I'd log it through the **pointer-ticket process** with the file, the line and the correction, so it isn't lost. I haven't fixed it inline and I haven't filed the ticket.

## Decisions for you

1. **Hold further build cures** until we know whether (a) and (b) share a cause? I recommend yes.
2. **Open the sibling exploration** into the shared runner and storage layer? I recommend yes. It's the most promising lead.
3. **File the typo pointer ticket?** It's low priority and needs no further thought.

If (b) turns out to be unrelated to (a), the build needs its own investigation into the cause. That would mean reading the actual failure logs, not adding a fifth cure.
