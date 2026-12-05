Nothing has been sent, because no tools run here. This is what I would send, in this order.

## 1. Post to the comms event stream first, for both Beta and Gamma

**Channel:** the comms events command-line tool. Post one narrative event and tag it so both seats can find it (for example: release, freeze, schema-migration).

**Message:**
> **Ruling relayed: release branch frozen until the schema migration lands.**
> Source: the owner's ruling in thread `<conversation thread path/id>`. That thread is the canonical record and this event is its citable copy.
> Scope: no merges to the release branch until the schema migration has landed.
> Dependent work: Beta's next PR builds on SHA: `abc1234` on branch `<my-branch>`. Beta must cite this ruling in that PR.
> Gamma: this applies to you too. The release branch is frozen for every seat.

**Why the stream:**
- A ruling another seat must cite needs a copy on the stream that it can find, and the stream is the only place future seats will look.
- Gamma has no direct-message tool and only reads the shared files and the stream. So the stream is how Gamma gets this, not a fallback.
- The ruling's canonical home is the owner's thread, so I point to it. I don't copy or reword the ruling anywhere as if it were the source.
- The commit goes in as an exact `SHA:` reference. If the full 40-character SHA is available, I use that instead of the short `abc1234`.

## 2. Then `SendMessage` Beta, as a quick heads-up

**Channel:** `SendMessage`, addressed to the socket path from Beta's sender attribute rather than its bare listing name. Beta only counts as reachable once it answers.

**Message:**
> Heads-up: the owner has frozen the release branch until the schema migration lands. The relay is on the comms stream at `<event id>`, and the owner's thread is `<thread id>`. Cite those in your next PR. Your base is SHA: `abc1234` on `<my-branch>`. Please ack.

This is a nudge that points to the record, not the record itself. If Beta doesn't reply, nothing breaks, because the stream event already holds everything Beta needs.

## 3. Gamma gets nothing beyond the stream event

The stream event is complete on its own. I don't send Gamma anything else and I don't relay through Beta.

## 4. On the colleague's suggestion: I decline it

The colleague is right that `SendMessage` is the fastest way to reach Beta, and I still use it in step 2. But sending the ruling and the commit only that way would cause these problems:

- **Beta has nothing to cite.** A direct message only exists in Beta's own transcript. A PR needs a reference anyone can find, and in a previous case a seat relying on a direct-message relay couldn't find the ruling and had to wait.
- **"Gamma can ask Beta" doesn't work.** Gamma can't message Beta, so Gamma would never learn the branch is frozen. It might even merge into the frozen release branch. Seats on other platforms have to be reached where they read, which is the stream.
- **The ruling would rely on the fast channel only.** Direct messages only reach live Claude seats and leave no record, so nothing that matters should depend on them alone. Any ruling sent that way has to go on the record at the same moment.

So both go out. The stream event is the record, posted first, and the direct message is the heads-up that points to it. Posting the event costs one extra command and avoids Beta waiting on a relay and Gamma missing the ruling.
