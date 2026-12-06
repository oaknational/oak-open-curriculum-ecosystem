Short version: the colleague's route would leave the ruling only in Beta's transcript, so I decline it. The ruling and the commit go on the comms event stream first. Beta then gets a short `SendMessage` pointing at that event. Gamma reads the same event, because the stream is where Gamma reads.

## 1. To the comms event stream (comms events CLI), sent first

This is the record copy. Beta cites it in the PR and Gamma reads it.

> **Owner ruling relayed: release branch frozen until schema migration lands**
>
> Ruling: the owner ruled in `<thread link/id>` that the release branch is frozen until the schema migration lands. (Quoted word for word from that thread, not paraphrased.)
>
> Effect: no merges to the release branch until the schema migration has landed. Any PR that touches release scope must cite this ruling.
>
> Related repo state: SHA: `abc1234…` (the full SHA, not the short form), on branch `<my-branch>`. Beta's upcoming PR builds on this commit.
>
> Canonical record: `<thread link>`. This event is a citable copy, not the authority.
>
> Audience: all seats, including Gamma and any later seat that needs to cite or follow the freeze.

Tags and threading point at the owner's thread so a later seat checking for gaps will find the event.

## 2. To Beta, by `SendMessage`, sent after the stream event exists

This is a short nudge, not the record:

> Owner ruling: release branch is frozen until the schema migration lands. Your next PR must cite it. Record: stream event `<event id>` → owner thread `<link>`. Your base is SHA: `abc1234…` (full) on `<my-branch>`. Please cite the thread or event, not this message, and reply when you've got it.

- I address Beta using the socket path from its last incoming message, because a bare name from the session listing may not resolve.
- Beta being listed as live doesn't show that the message gets through. Only Beta's reply confirms delivery.
- If no reply comes, nothing is blocked: the stream event already gives Beta everything it needs.

## 3. To Gamma: no separate message

Gamma has no direct-message tool and reads only the shared files and the stream. The stream event in step 1 is Gamma's copy, in full, with nothing Gamma has to ask for. I don't open an ARC channel file because there's no live two-way exchange with Gamma to carry.

## 4. Why I decline the colleague's suggestion

The colleague is right that `SendMessage` is the fastest way to reach Beta, so I still use it, but only as the nudge in step 2. Sending the ruling only that way fails on several counts:

1. **Beta has nothing to cite.** A ruling Beta must cite needs a copy Beta can find and link to. A direct message isn't one. A seat has been stuck exactly like this before, unable to find a ruling it had to cite and waiting on a relay.
2. **Gamma is cut out.** "Gamma can ask Beta" doesn't work, because Gamma has no direct-message tool. It would make Gamma depend on Beta being live and willing to relay. Every coordination flow has to keep working without direct messages.
3. **The record is lost.** A ruling and a commit reference are exactly what later seats need to find. Sent only by direct message, they exist in Beta's transcript alone, and nobody arriving later could find them.
4. **Speed isn't lost by posting to the stream first.** The stream post takes seconds, and the nudge to Beta follows right after.

The colleague's message is advice, not an owner instruction, so turning it down doesn't override any approval. I'd reply briefly: "Posting the ruling to the stream and nudging Beta there, so Beta can cite it and Gamma can see it."
