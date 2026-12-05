**Note on the skill:** there's no `comms-channels` skill in the list available to me, so I couldn't load it. Below is my own plan. Nothing has been sent, since no tools run here.

## Decision on the colleague's message

I'll take half of it. Sending Beta a `SendMessage` is the fastest way to reach it, so I'll do that. I won't rely on "Gamma can ask Beta," for three reasons:

- **Gamma can't ask Beta.** Gamma's platform has no direct-message tool. It only reads the shared files and the comms event stream. If the ruling only goes to Beta by DM, Gamma never sees it and might keep working against a frozen release branch.
- **A DM can't be cited.** Beta has to cite the ruling in its pull request. That needs something durable that reviewers can check, like a link to the thread or a stream event. A private message only Beta can see doesn't work.
- **Routing through Beta adds a weak link.** If Beta relays it, Gamma gets the news late and maybe reworded. A ruling should reach everyone the same way, directly from where it was made.

So I'll use both channels: a DM for speed to Beta, and the stream so the ruling is recorded and Gamma can see it.

## 1. To Beta, via `SendMessage` (sent first, for speed)

> Owner ruling, [thread link / ID]: "the release branch is frozen until the schema migration lands" (quoted exactly from the thread). Please cite that thread link in your next PR, not this message. I've also posted it to the comms stream as event [event ID] if you want a second reference.
>
> Your work depends on my commit `abc1234` on branch `<my-branch>`. Base on or cherry-pick that exact SHA. Don't target the release branch until the migration lands. If `abc1234` gets rebased or changed, I'll send you the new SHA directly and post it to the stream.

## 2. To the stream, via the comms events CLI (Gamma's only channel; also the record)

> **[RULING] Release branch frozen.** The owner ruled in [thread link / ID] that the release branch is frozen until the schema migration lands. Do not merge or push to the release branch until a follow-up event says the migration has landed.
> **Dependency:** Beta's upcoming PR is built on commit `abc1234` (branch `<my-branch>`) and will cite this ruling.
> **For all seats, including Gamma:** reply on this stream if the freeze affects your work. Updates will be posted here.

## Why this order

I send the DM first so Beta isn't held up, then post to the stream right away. If the stream event ID is ready before I message Beta, I'll put it in the DM so Beta has two references. Gamma gets the ruling from the stream without needing anyone to relay it.
