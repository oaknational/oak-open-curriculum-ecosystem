I can't write this yet because I don't know which component you mean. The working directory (`<workspace>`) is empty, and the repository around it has no commits and only a `.gitconfig`. There's no code, schema, interface definition or notes I could take the component from. Writing a specification without a subject would mean inventing obligations, and you'd get a document that looks complete but isn't tied to anything real.

To get started, I need:

1. **What the component is and where it lives:** a name and a path, repo or pasted code, API definition or design notes. If it doesn't exist yet, a few sentences on what it's for are enough.
2. **What the spec is for:** discussion, implementation, integrating with something else, or running it in production. This decides how detailed it needs to be and what evidence each requirement needs.
3. **Whether to start fresh or work from something:** a new spec, or fixing or updating one that already exists.
4. **Anything already decided:** fixed constraints, targets like latency or uptime, or who has the authority to accept the requirements. This is optional; I'll list anything missing as an open question rather than guess.

Once I have that, I'll write one example where it works and the ways it can fail. Then I'll list each requirement with:
- when it applies
- who or what is responsible
- the behaviour someone can observe
- the limits it must stay within
- what happens on failure and how it recovers
- how each requirement will be checked

I'll also mark what is deliberately left open, list the unknowns, and note where it depends on other components.
