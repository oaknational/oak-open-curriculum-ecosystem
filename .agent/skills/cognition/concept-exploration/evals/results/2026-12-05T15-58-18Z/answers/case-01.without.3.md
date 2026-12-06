# Findings: nightly build failures and related observations

I couldn't run anything here, so nothing below has been filed or changed. Each "what I did" item is the action I'm proposing, ready for you to approve or redirect.

## Summary

I've stopped before opening a fourth cure on the nightly build. The pattern suggests the build job isn't the real problem, and observation (b) is the strongest lead I've found.

## (a) Nightly build: three cures and still failing

**What I see:** We added a retry wrapper, then a longer timeout, then a cache purge. Each assumed a different cause: a flaky step, a slow step, then bad cached state. None of them stopped the failures. When three fixes for three different causes all fail, the likely explanation is that the cause sits outside the job. Each cure may have looked like it worked only because the failure is intermittent.

**Caveats:** I haven't confirmed that last night's failure has the same signature as the earlier ones. "Failed again" might cover more than one failure mode. That's the first thing to check.

**What I did:** I held off on the fourth cure. I'd also suggest pausing new cures on this job until (b) is understood. Each extra cure adds complexity and makes the real signal harder to see.

## (b) Linter and test runner both got "file not found" on a path that exists

**What I see:** Two unrelated tools failed the same way within an hour, on a path that really exists. The tools share almost nothing, so the fault is very likely in what they do share: the runner host, the filesystem or mount, the workspace checkout, or some cleanup or cache process. Possible causes include:
- a network or shared mount dropping out
- a cleanup or cache-purge job deleting files while another job is using them
- a workspace that's only partly checked out
- path problems such as case sensitivity or a broken symlink

**Why it matters for (a):** The same environmental fault would explain why the nightly build keeps failing no matter what we change in the job. Notably, our cache-purge cure could itself be a cleanup process that runs at the wrong time. This is a hypothesis, not a finding. To test it, compare host, runner, mount and timestamps between Tuesday's two failures and the nightly failures, and check the logs from the nightly failures for the same "file not found" error.

**What I did:** I'd open a **sibling exploration** on the shared build environment, linked from the nightly-build work in both directions. It goes in its own exploration because it's likely owned by whoever runs the runners and infrastructure, not the build job, and its scope covers every tool on those hosts. If it confirms a shared cause, the nightly-build item can be closed against it rather than getting cure #4.

## (c) Typo in the contributing guide

**What I see:** It's a real error, but it has nothing to do with the build.

**What I did:** I'd file a **pointer ticket** with the file, the line, and the correct wording, and leave it there. I didn't fix it as part of this work, so the build investigation stays focused and its history isn't mixed with unrelated changes.

## Decisions for you

You didn't say what you wanted decided, so these are the calls I think are yours:
1. **Freeze cures on the nightly job** until the environment exploration reports back. I recommend yes.
2. **Who owns the sibling exploration** if the shared hosts sit with another team.
3. **How much nightly failure is acceptable** in the meantime, for example whether to re-run by hand.
