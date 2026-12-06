I'm declining the colleague's plan. A `SendMessage` alone would leave the ruling in Beta's transcript only, and the comms-channels skill says a ruling another seat has to cite must be an event on the stream. The faster route is still worth using, but only as a nudge pointing at that event.

## 1. First: one event on the comms stream (for Beta, Gamma and later seats)

**Channel:** the comms events CLI. I post it as soon as I've seen the ruling, before any direct message. It's one event that reaches both Beta and Gamma, so I don't write a separate message for Gamma.

**Event (tagged as a ruling relay and a release-branch freeze):**

> **Owner ruling relayed: release branch FROZEN until the schema migration lands.**
> Source: the owner's ruling in thread `<thread ref>`. That thread is the canonical record and this event is its citable copy.
> Effect: no merges to the release branch until the schema migration lands. This applies to every seat on every platform.
> Repo state that depends on it: `SHA: abc1234<…full 40-character SHA>` on branch `<my branch>`. Beta's upcoming PR builds on this commit and must cite this ruling.
> Seats affected: Beta (PR must cite the ruling), Gamma (release branch frozen for you too), and anyone who joins later.

Notes on the content:
- I give the full SHA, not just `abc1234`, because seats will act on it.
- I link the owner's thread as the source instead of restating the ruling from memory. If the thread hasn't recorded the ruling verbatim yet, I add it there too.

## 2. Then: `SendMessage` to Beta

**Channel:** `SendMessage`, addressed to the socket path from Beta's sender attribute rather than its bare name, since a bare name may not resolve.

**Message:**

> Owner ruling you need to cite in your next PR is now on the stream: event `<event id>`. Release branch frozen until the schema migration lands. Your base is `SHA: <full sha of abc1234>` on `<my branch>`. Please cite the stream event or the owner's thread `<thread ref>`, not this message. Ack when seen?

This is the right use for the fast lane: it wakes Beta in seconds and points at the durable record. Beta's own listing doesn't prove the message got through, so I count Beta as reached only when it replies.

## 3. Gamma: nothing extra

Gamma reads the stream and the shared files, so step 1 already reaches it.

## Why I'm declining the colleague's suggestion

- **A `SendMessage` alone leaves no record anyone can find.** Beta needs something citable in its PR. A message in Beta's transcript can't be cited and no future seat can find it. A ruling sent this way on 2026-09-29 left the seat that had to cite it waiting on a relay.
- **"Gamma can ask Beta" leaves Gamma out.** Gamma can't send or receive direct messages, and seats on other platforms are first-class participants. Gamma also wouldn't know it needs to ask, because nothing in its channels would mention a freeze.
- **No process should depend on direct messages.** If the freeze reaches Gamma only through Beta, it fails when Beta goes offline or the direct link drops.
- **The speed gain is small.** The stream event takes a few seconds and the `SendMessage` still wakes Beta immediately. Doing both is about as fast and nothing is lost.

One caution: my relay is not the owner's approval. If Beta or Gamma needs an exception to the freeze, they have to ask the owner, not take it from me.
