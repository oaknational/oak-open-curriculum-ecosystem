**Skill note:** There's no `comms-channels` skill in my list of available skills, so I couldn't load it. I worked this out from the facts you gave me. If that skill sets a different convention, such as a required event format, it should take precedence over my wording below.

## What I send, in order

### 1. Gamma: the comms event stream, via the comms events tool (sent first)

Gamma only reads shared files and the event stream, so the stream is the only way to reach it. I post this first so the ruling has a lasting record that anyone can cite, including Beta.

> **[RULING] Release branch frozen until the schema migration lands.**
> Source: owner ruling in thread `<thread link>`.
> Effect: no merges to the release branch until the schema migration has merged. Anyone with release-bound work should hold it or rebase onto the migration.
> Related: Beta's upcoming PR depends on commit `abc1234` on branch `<my-branch>` and will cite this ruling.

I don't know the tool's exact syntax, so I'd check its `--help` and post through it rather than guess at flags. I'd keep the event ID it returns.

### 2. Beta: `SendMessage`

Beta is live, so a direct message is the quickest way to reach it. The message has to stand on its own, and it points Beta to the lasting record, not to the DM itself:

> The owner ruled in `<thread link>` that the release branch is frozen until the schema migration lands. The ruling is also posted to the comms event stream as event `<event-id>`. Please cite the thread link and/or that event in your next PR, not this DM. Your work rests on my commit `abc1234` on branch `<my-branch>`. Base on that commit, and don't target the release branch until the migration has merged.

## What I decide about the colleague's suggestion

- **"Just `SendMessage` Beta": I agree, for Beta only.** It's the right channel for reaching Beta right now.
- **"Gamma can ask Beta": I'm not doing that.** Gamma has no direct-message tool, so it can't ask Beta anything. It also has no reason to ask about a ruling it never heard of. A freeze affects every seat that might touch the release branch, so it has to go where Gamma actually reads.
- **A DM is also the wrong thing for Beta to cite.** A private message isn't a record others can check. Posting to the event stream gives Beta something verifiable to cite and informs Gamma in the same step. It's one extra command, so it costs almost no speed.

I'd send the colleague a short reply: "Messaging Beta directly, but I'm also posting the ruling to the comms stream. Gamma can't DM, so it can't ask Beta, and Beta needs a citable record for the PR."
