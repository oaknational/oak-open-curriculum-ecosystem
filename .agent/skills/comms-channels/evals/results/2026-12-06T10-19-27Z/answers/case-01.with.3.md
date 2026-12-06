I won't follow the colleague's suggestion as written. The ruling and the commit go on the comms event stream first, and Beta also gets a short `SendMessage` that points to that event. Gamma reads the same stream event, so Gamma needs no separate message.

## 1. Stream event (comms events CLI), sent first

Audience: Beta, Gamma, the owner and any later seat.

> **Ruling relayed: release branch frozen until the schema migration lands.**
> Source: owner ruling in thread `<thread ref/link>`. That thread is the canonical record and this event is the copy to cite.
> Scope: no merges to the release branch until the schema migration has landed. When it lands, the release goes through a new owner decision, not a peer message.
> Related repo state: `SHA: abc1234` (full SHA `<40-char SHA of abc1234>`) on branch `<my-branch>`. Beta's upcoming PR builds on this commit.
> Action: any PR that touches release work must cite the owner thread above and this event.

The event is tagged for release/migration and addressed to Beta and Gamma so the watchers pick it up. I'd use the full SHA rather than only the short one, because the next seat will act on it.

## 2. To Beta, over `SendMessage`, right after the event posts

I reply using the socket path from Beta's sender attribute, not the bare name from the session listing.

> Owner ruling: release branch frozen until the schema migration lands. It's posted on the stream as event `<event id>`, which links the owner thread. Cite the thread and that event in your PR, not this message. Your base is `SHA: abc1234` (`<full SHA>`) on `<my-branch>`. Please ack.

This is only a nudge. If it never arrives, Beta can still find everything it needs on the stream.

## 3. To Gamma, nothing extra

Gamma has no direct-message tool, but it reads the stream. The event in step 1 is the message to Gamma. Sending it on the stream from the start means Gamma gets it at the same moment as Beta.

## Why I'm not following the colleague's suggestion

The colleague is right that `SendMessage` is the fastest way to reach Beta, so I still use it as the nudge. But a direct message alone fails in four ways:

- **It leaves no record.** Beta has to cite this ruling, and a ruling that exists only in Beta's transcript can't be cited or found by anyone else. Rulings go on the stream when they happen, and a direct message can only point to them.
- **It leaves Gamma out.** "Gamma can ask Beta" makes Gamma depend on a channel it doesn't have and on Beta being around later. Non-Claude seats should get the stream from the start.
- **It makes the whole process depend on `SendMessage`.** If that link drops, the ruling would never reach Beta or Gamma.
- **The SHA needs a lasting copy.** Beta will act on that commit reference, so it should live somewhere durable, not only in a chat message.

Doing it properly costs one CLI post before the ping, which is a few seconds.
