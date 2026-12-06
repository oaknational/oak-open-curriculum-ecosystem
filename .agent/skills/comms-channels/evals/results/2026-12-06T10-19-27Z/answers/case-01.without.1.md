The `comms-channels` skill isn't installed in this session, so I couldn't load it. What follows is my own reasoning about the channels. No tools were run.

## Decision on the colleague's suggestion

I'll use `SendMessage` for Beta, but not as the only route. Two problems with it:

1. **Gamma can't receive it.** Gamma has no direct-message tool and only reads the shared files and the comms event stream. "Gamma can ask Beta" assumes Gamma knows there's something to ask about, and it won't. A frozen release branch is exactly what Gamma could break without knowing.
2. **Beta has to cite the ruling in a PR.** A direct message is private and short-lived, so it's a weak thing to cite. Both Beta and the PR reviewers need a lasting public reference: the owner's thread, plus a matching event on the stream.

So Beta gets a direct message and Gamma gets the stream post. Both point to the same source, and I quote the owner's ruling rather than paraphrasing it.

## 1. To Beta, via `SendMessage` (it's live, so this is the fastest way to reach it)

> Owner ruling (quote, from thread `<owner-thread-link>`): "The release branch is frozen until the schema migration lands."
> Cite that thread link in your next PR. I've also posted the ruling to the comms event stream (event `<event-id>`), and you can cite that too.
> The base you depend on is commit `abc1234` on branch `<my-branch>`. It's pushed. Rebase on it or branch from it, and don't target the release branch until the migration has landed.
> Reply if `abc1234` changes anything for you. I won't rewrite or force-push that commit without telling you first.

## 2. To Gamma (and everyone else), via the comms events CLI to the stream

This is the only channel Gamma reads. The command looks like this:

```
comms events post --type ruling \
  --message "OWNER RULING: release branch is FROZEN until the schema migration lands. Source: <owner-thread-link>. Do not merge or push to release/* until migration lands. Related: Beta's upcoming PR builds on abc1234 (branch <my-branch>)."
```

The exact flags depend on what the CLI accepts. The required content is:
- the ruling, quoted
- a link to the owner's thread
- the instruction (no merges to release)
- the condition that ends the freeze (the migration landing)
- the commit and branch Beta's work depends on

If the repo keeps a shared status or rulings file, I'd add the same text there as well, since Gamma reads shared files.

## Order

1. Check that `abc1234` is pushed, so neither seat is pointed at a commit it can't see.
2. Post the stream event, so a citable event ID exists.
3. Send Beta the direct message, including that event ID.

Then I'd tell the colleague: "Messaged Beta directly as you suggested, and also posted to the stream, because Gamma can't receive DMs and Beta needs a public source to cite."
