I can't tell which component you mean, so I haven't written anything yet. The working directory (`<workspace>`) is empty and the repo has no commits, so there's no code, schema or document for me to work from. I'd rather ask than make up a subject and write rules for it.

To write the spec, I need:

1. **The component:** its name and what kind of thing it is (an API, a service, a UI component, a library module, a data pipeline, an agent behaviour, etc.). If it lives somewhere else, give me the path or paste the code, interface definition or notes.
2. **The task:** a new spec, fixing an existing one, or updating one because something changed. If something changed, tell me what.
3. **What the spec is for:** discussion, building it, connecting it to other systems, or running it in production. This decides how detailed and how firm it needs to be.
4. **Any existing material:** schemas, tests, tickets, design notes or constraints. I'll link to them as the source of truth rather than copy them.

Once I have these, I'll start with one case where things go right and a few where they go wrong. From those I'll write:
- what the component must do
- what it must preserve
- what it is allowed to vary
- what no consumer may rely on
- the open questions, each marked as blocking, to be investigated within limits, or an accepted risk
- how each important claim will be checked
