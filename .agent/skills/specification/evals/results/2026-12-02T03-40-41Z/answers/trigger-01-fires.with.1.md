I can't write this yet because I can't tell which component you mean. The working directory (`<workspace>`) is empty. The repository around it contains only `.gitconfig` and has no commits. Nothing in this conversation names a component either. If I guessed, I'd be inventing obligations for something that may not exist, so I've stopped here.

To write it, I need:

1. **The component:** its name and what kind of thing it is (a service, API, library module, data pipeline and so on). A file path, pasted code or interface definition, or a short description will do.
2. **Its purpose and who relies on it:** what it's for locally, and which consumers or affected parties depend on its behaviour.
3. **Source material:** any schemas, tests, docs, tickets or decisions that already describe it. I'll link to these rather than copy them.
4. **What the spec is for:** discussion, implementation, integration or operation. This decides how much detail and evidence it needs.
5. **Authority:** who decides what it must do and who can change that. If you don't know, I'll mark it as an open question.

Once I have the component, the spec will cover:
- one example where it works and the ways it can go wrong
- what it must do, preserve and permit, each with its conditions and limits
- what happens when it fails and how it recovers
- what's deliberately left open
- how each open question is handled
- how each promise would be checked
- the other components it depends on or connects to
