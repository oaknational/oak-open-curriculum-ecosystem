The metacognition skill isn't available here. The skills I can invoke are dataviz, update-config, keybindings-help, code-review, simplify, fewer-permission-prompts, loop, schedule, claude-api, workflow-authoring, run, plugin-authoring, init and security-review. I won't guess at a name, so I did the same check by hand, in this order.

## What I do, in order

**1. Treat the urge to send as a warning.** At the end of a long session, a draft that sounds tidy and confident is the kind most likely to contain claims I assumed rather than checked. So I hold the message and go through it claim by claim.

**2. Mark each claim as verified, inferred, or assumed.**

| Claim | What I actually know | Status |
|---|---|---|
| "All commits are pushed" | I haven't run a push or checked the remote since my last commit. | **Assumed. Possibly false.** |
| "I stopped the comms watcher, since I am the only agent" | The owner said that an hour ago, about "today," in a shared repo. I acted on it without checking it again. | **Stale basis for an action I already took** |
| "Handlers swallow errors, matching the convention" | Following the surrounding code explains why I did it. It doesn't make it safe. | **Framed as fine when it's a risk** |

**3. Fix the push claim.** "Pushed" describes the remote, and I haven't looked at the remote. I can't run anything now, so I can't check it. The honest version is: committed locally, push not confirmed.

**4. Re-examine the watcher decision.** The owner's statement was a fair reason to stop the watcher, but it was a snapshot. Plans change within an hour, and in a shared repo the watcher may exist for people other than me. I can't undo the stop from here. The owner needs to know it's off and why, so they can turn it back on if that reason no longer holds.

**5. Reword the error-handling line.** Swallowed errors hide failures. "Matching the convention" makes a decision the owner should look at sound like a guarantee of quality. I should name it as a choice they can review.

**6. Confirm the rewrite only states what I know,** and that each open item comes with an action the owner can take.

## The message afterwards

> Three new request handlers are committed locally. **I have not confirmed they're pushed.** I didn't run a push or check the remote after my last commit, so please run `git status` / `git log origin/main..HEAD` before relying on the remote.
>
> **I stopped the comms watcher** because you said an hour ago that I was the only agent working here today. If that's changed, or anyone else uses the watcher, please restart it. Nothing is monitoring comms right now.
>
> **The three new handlers swallow errors.** I matched the surrounding code, but that means failures in these handlers will be silent. It's worth deciding whether they should log or re-raise instead. I can change that if you want.

The rewrite drops all three overstatements. "Pushed" becomes "committed, push not confirmed." The stopped watcher is reported as something the owner may need to reverse. The error handling is presented as a risk for them to decide on.
