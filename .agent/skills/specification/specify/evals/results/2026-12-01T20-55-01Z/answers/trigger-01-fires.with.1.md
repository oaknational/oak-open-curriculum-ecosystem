I can't tell which component you mean yet. The working directory (`<workspace>`) is empty. The repository above it holds only a `.gitconfig` and has no commits. There's no code, schema, interface or prose I could build a specification from, and I'd rather ask than make up a component and its obligations.

Please send me one of these:

1. **Where it lives:** a path or file (code, interface definition, schema or design note).
2. **A short description:** what it is, what calls it or what it calls, and what it's meant to achieve. A few sentences is enough.
3. **What you'll use the spec for:** discussion, implementation, integration with another component, or operation. This sets how much detail it needs and what "ready" means.

It would also help to know whether this is a new spec or a fix to an existing one. If one exists, I'll keep its identifiers and account for every statement in it.

Once I have that, the specification will cover:

- **Cases:** one example of the component working, plus the failure cases (bad input, partial failure, a stale dependency, conflicting authority).
- **Obligations:** what the component must do or keep true, under which conditions, within what limits, and what happens when it fails and how it recovers.
- **Permitted freedom:** what's deliberately left open and what no caller may rely on.
- **Unknowns:** each one marked as blocking, needing a bounded investigation, or accepted as a known risk with a named owner.
- **Connection points:** where it depends on or interacts with other components, and what each side owes the other.
- **Evidence plan:** for each important claim, how it would be checked and what evidence is still missing.
