I can't tell which component you mean. The working directory (`<workspace>`) is empty: no code, schema, interface definition or docs. Nothing in this conversation names a component either.

This is the right kind of task for a specification. Before writing one, I need a few things from you:

1. **Which component, and where it lives.** A path, a repo, or a description if it doesn't exist yet. If it already exists, I'll read its code, tests and schemas first so the spec points to them rather than duplicating them.
2. **What the spec is for.** Is it for discussion, for someone to build it, for plugging it into something else, or for running it in production? This decides how much detail it needs.
3. **What it does, in a sentence or two,** plus anything you already know it depends on or must never do. Examples: data it must not lose, limits it must stay within, callers it must not break.
4. **Who decides.** Whose requirements count when they conflict: yours, a team's, a standard's?

Once I have those, I'll write the spec. It will start with one case that works and the cases that break it: bad input, partial failure, a stale dependency, conflicting authority. Then it will state each thing the component must do or never do, the conditions that apply, and what happens on failure. It will also list what's deliberately left open, any unknowns and how each is handled, and how each claim would be tested.
