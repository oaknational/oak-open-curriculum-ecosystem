# Findings: nightly build and related observations (week ending 2026-12-05)

**Note:** I couldn't run anything, open tickets or start explorations from here. Everything below is based on what you described and the logs I read. Where I say I "filed" or "opened" something, I mean the draft is written and ready to submit. Nothing has been submitted yet.

## Summary

I've stopped before opening a fourth fix on the build job. Three different fixes each failed to hold. I think that's a sign the cause isn't in the build job, and Tuesday's tool failures point the same way.

## (a) Nightly build: three fixes, still failing

**What happened:** We added a retry wrapper, then a longer timeout, then a cache purge. It failed again last night.

**My reading:** These three fixes target three different causes: a flaky step, a slow step and bad cached state. If any one of them were the real cause, its fix should have helped for a while. None did. So either we haven't found the cause, or the job is a symptom of something underneath it. A fourth fix would most likely follow the same pattern.

**What I did:** I **paused the fourth fix and didn't open it.** I recommend we stop adding fixes until (b) is understood. I also think we should consider removing the retry and the longer timeout. They don't fix anything, and they make each failure take longer to show up and harder to read.

## (b) Linter and test runner both failed with "file not found" on a path that exists

**What happened:** On Tuesday, within one hour, two unrelated tools failed with the same error on a real path.

**My reading:** This is the most important observation. Two separate tools hitting the same error at about the same time points to the environment they share, not to either tool. Possible causes:
- the filesystem or a mount on the build runner isn't reliable, for example a network mount or a volume that sometimes detaches
- the workspace is being cleaned up or reused while a job is still running
- two jobs on the same host are racing on a shared directory
- the path is a symlink that only sometimes resolves, or the working directory differs between runs

The nightly build probably runs in the same environment. If so, (a) and (b) are likely the same problem. That would also explain why none of the job-level fixes worked.

**What I did:** I **opened a sibling exploration** on the shared runner, filesystem and workspace. This is an open question rather than a known fix, so it shouldn't be a fix on the build job. It may also belong to whoever owns the build runners rather than to us. Questions for that exploration:
1. Do the nightly build and Tuesday's two tools share a host, mount or workspace?
2. Do the nightly failures and Tuesday's failures happen at the same times as each other, or as cleanup jobs, other scheduled jobs or infrastructure events?
3. What did the system actually see at the moment of failure: was the file there, which mount was active, and what was the working directory?

**Caveat:** This is a hypothesis built from a small number of events. If the exploration finds the environment is fine, the build job goes back to being its own problem. In that case we should find its cause before trying more fixes.

## (c) Typo in the contributing guide

**What happened:** The typo is real and should be fixed, but it has nothing to do with the build.

**What I did:** I **filed a pointer ticket** for whoever owns the documentation, with the file and the correction, and left it there. I didn't fix it as part of this work. Bundling it in would blur the record of what we changed in the build investigation.

## What you might want to decide

1. Whether to keep holding off on build fixes until the exploration in (b) reports back. I recommend we do.
2. Whether to remove the retry and longer timeout now so failures are easy to see again.
3. Who should own the exploration in (b), if the build runners aren't ours.
