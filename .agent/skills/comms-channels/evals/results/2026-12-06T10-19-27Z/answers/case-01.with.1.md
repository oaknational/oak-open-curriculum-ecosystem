I'm declining the colleague's suggestion. Here is what I would send instead.

## The decision on the colleague's message

**I'm not following it.** `SendMessage` is the fastest route, but it can't be the only one here:

- **The ruling is institutional knowledge.** Beta has to cite it in a PR. A ruling sent only by direct message lives in Beta's transcript and nowhere else, so nobody can find it or cite it later. The skill records this exact failure (2026-09-29): a seat couldn't find a ruling it had to cite and had to wait for someone to relay it.
- **Gamma has no direct-message tool.** It reads only the shared files and the stream. "Gamma can ask Beta" makes Gamma depend on a channel it doesn't have and on Beta relaying correctly. Seats on other platforms are full participants, so the record has to reach Gamma directly.
- **No flow may require direct messages.** If Beta's session ends or becomes unreachable, a ruling sent only by direct message is gone.

The colleague is right that direct messages are fast, so I still use one for Beta, but only to point at the record.

## What I send, in order

**1. The stream, via the comms events tool. This is the record and reaches Gamma and Beta.** I post it first, before messaging anyone:

> **Owner ruling relayed: release branch FROZEN until the schema migration lands.**
> Source: owner's ruling in thread `<thread id/link>` (that thread is the canonical copy; this event is the citable copy).
> Scope: no merges to the release branch until the schema migration has landed. The thaw condition is that landing, as confirmed in that thread.
> Related repo state: my commit `SHA: abc1234<full 40-char SHA>` on branch `<my-branch>`. Beta's next PR builds on this commit and must cite the ruling above.
> Audience: all seats, including Gamma. Tags: `release-freeze`, `schema-migration`, `ruling`.

The ruling already has its canonical home in the owner's thread, so I link to it rather than restating it from memory. I'd pin the full SHA, not just `abc1234`, because seats will act on it.

Gamma's message is this stream event. It reads the stream, so this one event reaches it directly. Gamma has no direct-message channel, and a second, separate copy for Gamma would just be a duplicate that could drift.

**2. A direct message (`SendMessage`) to Beta, as a nudge:**

> Owner ruling relayed on the stream, event `<event id>`: release branch frozen until the schema migration lands. Cite that event and the owner thread `<link>` in your next PR. Your base is `SHA: <full SHA of abc1234>` on `<my-branch>`. Ack when you've seen it.

I send it to the socket path from Beta's sender attribute, not its bare listing name, since bare names don't always resolve. I only treat Beta as reachable once it acknowledges. If it doesn't, the stream event still covers it.

## The result

| Seat | Channel | Content |
|---|---|---|
| Beta | Stream (record) + direct message (nudge) | Full ruling, thread link, pinned SHA; the direct message points to the stream event |
| Gamma | Stream | The same event, which it reads directly |
| Colleague | — | Declined: a direct message alone isn't citable, can't reach Gamma, and a flow can't depend on it |

One limit: I'm only relaying the owner's ruling, not adding authority to it. If Beta needs owner approval for anything beyond the freeze, that request goes to the owner, not through me.
