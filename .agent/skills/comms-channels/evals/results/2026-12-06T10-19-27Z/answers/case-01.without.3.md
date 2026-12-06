**I didn't use the comms-channels skill.** It isn't in my skill list, so I couldn't load it. The plan below is my own judgment, and nothing was sent because no tools ran here.

## To Beta: `SendMessage`

Beta is live and its next PR depends on this, so a direct message is the right channel for Beta.

> **Ruling:** The owner ruled in [thread link] that the release branch is frozen until the schema migration lands. Quote it word for word and link that thread in your next PR; don't cite this message.
> **Dependency:** Your work builds on my commit `abc1234` on branch `<my-branch>`, which is pushed to the remote. Base on or cherry-pick that exact SHA. If it changes, I'll tell you here and on the comms stream.
> I've also posted the ruling to the comms event stream so Gamma and the shared record have it.

Before sending this, I'd make sure `abc1234` is actually pushed. Otherwise Beta can't fetch it.

## To Gamma: comms events CLI post to the stream

Gamma has no direct-message tool, so the shared stream is the only way to reach it.

> **[RULING] Release branch frozen.** The owner ruled in [thread link] that the release branch is frozen until the schema migration lands. No merges or pushes to release until the migration is announced as landed. Related work: Beta's upcoming PR builds on commit `abc1234` (branch `<my-branch>`) and will cite this ruling.

I'd post this as a standalone event, not as a reply buried in other traffic. That way Gamma and anyone reading later can find it on their own.

## The colleague's suggestion: partly accepted

- **Accepted:** sending to Beta with `SendMessage`. It's the fastest route to Beta.
- **Rejected:** "Gamma can ask Beta." Gamma has no direct-message tool, so it can't ask Beta anything. It also can't ask about a ruling it doesn't know exists. And a freeze applies to everyone, so it belongs in the shared record, not only in a private message between two seats.

The extra cost is one CLI post, and it makes sure the seat most likely to break the freeze actually hears about it.
