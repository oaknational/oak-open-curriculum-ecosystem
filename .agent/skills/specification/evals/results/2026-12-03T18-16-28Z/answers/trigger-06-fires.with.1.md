I can't write this yet because I don't know which component you mean. The working directory (`<workspace>`) is empty: the repo has no commits and no files. Nothing in our conversation names the component either. Inventing a subject would give you a confident-looking spec of the wrong thing, so I need a few details first:

1. **What is it?** A name and a sentence or two on what it does, plus its kind (service, API, library module, UI component, data pipeline, agent behaviour, and so on).
2. **What is the spec for?** For example, discussing the design, handing it to someone to build, integrating it with something else, or running it in production. This decides how detailed the spec needs to be.
3. **What material exists?** Any design notes, interface sketches, tickets, code elsewhere, or constraints it must respect. Paste them or point me at a path.
4. **What does it depend on or connect to?** Other systems, components or people it relies on or serves, so I can name those connection points and say what each side owes.

Once I have those, I'll write:
- one example of the component working as intended, plus the failure and edge cases;
- testable requirements with their conditions and failure behaviour;
- what is deliberately left unspecified;
- each open question, with how it's handled;
- how each important claim would be checked.

The spec will say what it's ready for and won't claim readiness beyond that.
