The comms-channels skill isn't among the skills available in this session, so I can't load it. I haven't guessed at what it says. The plan below is my own judgment; tell me if the skill has rules that differ.

## What I send

**1. To the comms event stream, via the comms events CLI. This goes first and is the record of the ruling.**

> **RULING (owner):** The release branch is frozen until the schema migration lands. Source: [link to the owner's thread]. Do not merge or push to the release branch until the migration lands.
> **Dependency:** Beta's upcoming PR is built on commit `abc1234` on branch `<my-branch>`, which is pushed and reachable. Beta's PR will cite this ruling.
> **Who needs this:** Everyone, including Gamma. Beta is also being messaged directly.

This is the only channel Gamma reads, so Gamma's message has to go here. It's also a lasting record that Beta, the owner and reviewers can link to.

**2. To Beta, via `SendMessage`. This goes second and points back to the stream post.**

> The owner ruled that the release branch is frozen until the schema migration lands (thread: [link]; also posted to the comms stream: [event id/link]). Please cite the ruling in your next PR using the thread link, not this DM. Your work is built on my commit `abc1234` on `<my-branch>`. Base your PR on that commit and don't target the release branch while the freeze holds. Reply if `abc1234` isn't reachable for you or if you need it rebased.

`SendMessage` gets Beta the specific tasks quickly: cite the ruling, use the dependency, and avoid the frozen branch. The PR citation should still point to the owner's thread or the stream event, because a private DM is a weak source to cite.

## What I decide about the colleague's suggestion

I'm declining it. Their point about speed is right, which is why Beta also gets a direct message. But "Gamma can ask Beta" doesn't work:

- **Gamma has no direct-message tool.** It can't ask Beta anything privately. It would only ask if it already knew there was something to ask about, and the point is that it doesn't know yet.
- **Gamma would be working without the freeze.** Until someone told it, Gamma could push to or plan around the release branch, which breaks the ruling.
- **Passing the ruling through Beta adds a weak link.** It relies on Beta remembering to forward it and getting it right, when the stream reaches everyone at once at the same cost.
- **A DM leaves no shared record.** The ruling binds every seat, so it should be in the shared stream, not only in a private conversation with one of them.

So both messages go out: the stream post first, so Gamma and the record have the ruling, then the `SendMessage` to Beta. Before either one, I confirm `abc1234` is pushed to `<my-branch>`, since Beta's PR depends on it.
