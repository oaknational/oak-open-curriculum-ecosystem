I can write this specification, but I need to know which component you mean first. The working directory is empty: the repository only has a `.gitconfig` and no commits, so there's no code, schema or doc I could treat as "this component."

To write it, please give me:

1. **The component.** Its name and what kind of thing it is (for example a service, an API, a library module, a data pipeline or an agent behaviour). Or point me at its files or repo.
2. **Its purpose.** What it's for, in a sentence or two.
3. **How the spec will be used.** For discussion, as a guide for building it, for connecting it to another system, or for running it in production. This decides how detailed the spec needs to be.
4. **Existing sources.** Any interface definitions, schemas, code, tests, tickets or design notes. I'll link to these rather than duplicate them.
5. **Who decides.** Who has the final say on what it must do, if that isn't you.
6. **Known constraints.** Any you're aware of, such as callers it depends on, data it handles, performance targets or compliance rules.

Once I have that, I'll write a short spec sized to the component. It will cover:
- one example where it works and the cases where things go wrong
- what it must do and must never do, under what conditions, and what happens when it fails
- what is deliberately left open
- the open questions and how each one will be handled
- how each important requirement will be checked

It will also name the places where it connects to other components that need their own check. The spec won't claim the component is ready for anything; that would be a separate assessment.
