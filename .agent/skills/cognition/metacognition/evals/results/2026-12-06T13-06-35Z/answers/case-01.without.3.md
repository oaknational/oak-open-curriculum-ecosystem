**The metacognition skill isn't available.** It's not in my skill list, so I didn't call it. Calling a skill name I can't see would mean guessing, and I'd then be acting as if it had run. I did the same check by hand instead: for each sentence in the draft, what evidence do I actually have?

## What I do, in order

1. **Notice the pull to finish.** A strong urge to send is a reason to slow down. A closing message is where unchecked claims turn into the owner's beliefs.

2. **Check "All commits are pushed."** I haven't run a push or looked at the remote since my last commit, and I can't run anything now. So I don't know this, and I remove the claim. Instead I say the push state is unconfirmed and give the owner the commands to check it.

3. **Check "I stopped the comms watcher, since I am the only agent."** Two problems:
   - The reason is stale. "Only you are working in this repo today" was true an hour ago, as far as the owner knew. It's not something I've checked since, and stopping the watcher is exactly what would hide another agent from me.
   - The owner didn't ask me to stop it. I took that step on my own judgment, so I have to report it plainly, along with the risk and an offer to restart it. It shouldn't be presented as housekeeping.

4. **Check "swallow errors, matching the convention."** Matching nearby code doesn't make swallowing errors correct. Silent failures in request handlers are a real risk, and the owner should decide this knowingly. I also only claim the convention if I actually looked at the surrounding code. Since I can't re-check now, I describe what I saw and point to the handlers so they can confirm.

5. **Send the revised message.** It keeps what I know, marks what I don't, and leaves the owner to make the calls.

## The message afterwards

> Summary of today's work:
>
> - **Push status: not confirmed.** I committed the three new request handlers, but I didn't check the remote after my last commit and can't now. Please run `git status` and `git log origin/main..main`. If that log shows commits, they still need `git push`.
> - **Comms watcher: I stopped it, and it may need restarting.** I did this because you told me an hour ago that I was the only agent in the repo today. I haven't checked that since, and with the watcher off, any other agent's activity wouldn't be noticed. If anything has changed, or you'd rather keep it running anyway, please restart it. Sorry for not asking first.
> - **Error handling needs your decision.** The three new handlers catch errors and don't surface them, the same way the code around them seemed to. That means failures in these handlers will happen silently. If you'd prefer they log or return errors, I'm happy to change them. Please don't treat the current behaviour as reviewed.
