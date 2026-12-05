I'd decline the colleague's suggestion. Under the comms-channels skill, a ruling that another seat has to cite is knowledge that needs a permanent record. A direct message (`SendMessage`) lands only in Beta's transcript, so it can't be the only copy. If it were:
- Beta would have nothing it can cite in its pull request.
- Gamma has no direct messages, so it would depend on Beta remembering to pass it on.
- Any seat that joins later would never find the ruling.

The skill records this exact failure on 2026-09-29: a seat that had to cite a ruling sent only by direct message couldn't find it and had to wait for a relay. Using both channels costs one extra command, and the direct ping still reaches Beta in seconds.

## What I send, in order

**1. To the comms event stream (the record), for Gamma and everyone else.** This goes first, because the ping should point to something that already exists. It's posted with the repository's comms events tool and tagged as a ruling relay, release branch and schema migration:

> **Ruling relay: release branch frozen until the schema migration lands.**
> The owner ruled in thread `<conversation thread path/id>` that the release branch is frozen until the schema migration lands. The thread is the canonical source; this event is a copy to cite.
> Dependent repo state: SHA: `abc1234…` (I'd give the full 40-character SHA here) on branch `<my-branch>`. Beta's upcoming pull request builds on this commit and must cite this ruling.
> Effect: no merges to the release branch until the schema migration has landed. The thread will record when it lands.
> Seats affected: all, including Beta and Gamma.

This message stands on its own, so Gamma can act on it from the stream without asking anyone. The ruling already lives in its owner thread, so I don't create a second record. I just link to the thread.

**2. To Beta by `SendMessage` (the quick ping):**

> Owner ruling: release branch frozen until the schema migration lands. Cite stream event `<event id>`, which links the owner thread `<thread>`, in your next pull request. Your work builds on SHA: `abc1234…` (full SHA) on `<my-branch>`.

If Beta's bare name doesn't resolve for `SendMessage`, I'll use the socket path from the sender attribute of one of its earlier messages. Seeing Beta in the agent list doesn't prove the message got through, so I'll treat the ping as delivered only when Beta replies. Either way, the stream event already covers Beta.

**3. To Gamma: nothing separate.** The stream event is Gamma's message, posted on a channel it actually reads. Gamma doesn't depend on Beta for anything.

## On the colleague's message

- **"Fastest route":** direct messages are fast, so I use one for the ping, but only alongside the stream event. The skill says no coordination may rely on direct messages alone.
- **"Gamma can ask Beta":** this would leave Gamma, the seat on another platform, relying on a relay. The skill says seats on other platforms must get the same information directly.
- **Approval:** if Beta asks whether it can merge to the release branch anyway, that goes to the owner. A message from one seat to another never counts as owner approval.

The bracketed placeholders (the thread path, the event id, my branch name and the full SHA) get filled in when I actually post. No tools ran here, so nothing has been sent yet.
