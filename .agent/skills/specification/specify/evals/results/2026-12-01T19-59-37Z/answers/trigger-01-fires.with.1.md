I can't write it yet because I can't tell which component you mean. The working directory (`<workspace>`) is empty. The repository above it holds only a `.gitconfig` and has no commits, so there's no code, schema, tests or notes for me to read.

A specification written without the subject would just be a guess, so I need you to give me:

1. **The component:** a path, a repo to clone, or paste in its code, interface definition or a description.
2. **What the spec is for:** discussion, implementation, integration with something else, or running it in production. This decides how detailed it needs to be.
3. **Create, repair or revise:** whether this is a new spec, fixing an existing one, or tracing a specific change. If a spec, tickets or tests already exist, point me to them.
4. **Who decides:** whose say makes an obligation binding (you, a team, a standard), so I can tell settled requirements apart from proposals.

Once I have the component, I'll start with one case where it works and the cases where it goes wrong. From those I'll write each obligation: the conditions it applies under, the required behaviour, its limits, what happens on failure and how it recovers, and how it would be checked. I'll also say what's deliberately left open, list the unknowns with how each is handled, and name the other components it depends on.
