I can't write this yet because I don't know which component you mean. Your working directory (`<workspace>`) is empty: there's no code, schema, interface definition or document to read, and you didn't name a component.

A specification has to be built from the component's real behaviour and its authoritative sources. Inventing a hypothetical one would give you obligations nothing backs up.

To start, I need:

1. **Which component**, and where it lives: a path, a repo, a file you can paste, or a description if it doesn't exist yet.
2. **What the spec is for**: discussion, someone implementing it, integrating with it, or running it in production. This decides how detailed the spec needs to be.
3. **Any material you already have**: interface definitions, schemas, tests, design notes or tickets. I'll link to these as the source of truth rather than restate them.
4. **Whether this is new, a fix or a revision.** If you're updating an existing spec, tell me what changed.

Once I have the component, the spec will include:
- One worked example where it succeeds, and the failure cases (bad input, partial failure, a dependency that's out of date, conflicting authority).
- Each obligation: under which conditions the component must or must not do something observable or keep something true, within what limits, what happens when it fails and how it recovers, and how that will be checked.
- What is deliberately left open, and what callers must not rely on.
- Each unknown marked one of three ways: it blocks the work, it needs a limited investigation, or it's an accepted risk with a named owner.
- The other systems it connects to, with what each side owes, so those connections can be checked separately.
