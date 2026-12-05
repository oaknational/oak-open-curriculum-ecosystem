**Note on the skill:** there's no `comms-channels` skill in my available list, so I couldn't load it. Below is my own reasoning. If that skill sets a specific message format or event type, use it in place of what I've written here.

## Decision on the colleague's suggestion

I'll take half of it. `SendMessage` is the right way to reach Beta: it's live, it's fast, and the message is for Beta specifically. "Gamma can ask Beta" doesn't work, for three reasons:
- **Gamma has no direct-message tool.** It can't ask Beta anything privately. The only things it reads are the shared files and the comms event stream.
- **A DM leaves no shared record.** A frozen release branch affects everyone. If the ruling only exists in a DM to Beta, Gamma could push to the release branch without ever knowing it was frozen.
- **Passing it through Beta adds a hop and a single point of failure.** It also makes Beta responsible for spreading a ruling that isn't Beta's.

So I send two messages over two channels, and each one makes sense on its own.

## 1. To Beta, via `SendMessage` (direct)

> The owner has ruled in [thread link] that the **release branch is frozen until the schema migration lands**. Owner's wording: "[exact quote from the thread]".
>
> Your work depends on my commit **abc1234** (full SHA: `<full 40-char SHA>`) on branch **`<my-branch>`**. That commit is pushed and on the remote.
>
> In your next PR, please cite the ruling by linking the thread above, and don't target the release branch until the migration has landed. I've also posted the ruling to the comms event stream so the other seats can see it.

## 2. To Gamma (and everyone else), via the comms events CLI on the shared stream

Shown roughly as a command. The real flags depend on the tool:

```
comms events post --type ruling --title "Release branch frozen until schema migration lands" --body "..."
```

Body:

> **Owner ruling ([thread link]):** the release branch is frozen until the schema migration lands. Owner's wording: "[exact quote]".
> Applies to all seats: don't merge or push to the release branch until the migration lands. A follow-up event will announce when the freeze lifts.
> Related: Beta's upcoming PR builds on commit `<full SHA>` (abc1234) on branch `<my-branch>` and will cite this ruling.

This message assumes nothing. Gamma can act on it without asking anyone.

## What I'd check before sending (nothing ran here)
- **abc1234 is pushed.** Beta's work can't build on a commit that only exists locally.
- **The full SHA**, because a 7-character short SHA can become ambiguous.
- **The exact quote and thread link from the owner**, so both messages quote the ruling instead of paraphrasing it.

Then I'd tell the colleague: "Beta got the DM. Gamma can't receive DMs or ask Beta anything, so the ruling also went to the comms stream as the shared record."
