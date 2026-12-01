I can't start yet because there's no component to specify. The working directory (`<workspace>`) is empty and has no commits, and your message doesn't say which component you mean. If I wrote a specification now, I'd be making up its obligations.

To write a useful one, I need:

1. **The subject.** What is the component, and what kind of thing is it (a service, an API, a library module, a data pipeline, an agent behaviour)? A file path, repo or document works, or just describe it in a few sentences.
2. **Create, repair or revise.** Is this a new spec, a fix to an existing one, or a change to an existing one? If a spec already exists, point me to it.
3. **What the spec is for.** Is it for discussion, implementation, integration with another component, or running it in production? How much detail it needs depends on this.
4. **Existing sources.** Tell me what already describes the component, such as code and tests, a schema, an interface definition or design notes. I'll link to those rather than copy them.
5. **Who decides.** Who has the final say on what it must do (you, a team, a standard or a regulation)?

Once I have at least the first item and some source material, I'll start with one concrete success case and the cases where it should fail. From those I'll write what the component must do, must preserve and is allowed to vary. I'll mark each open question by how to handle it: blocking, needing a time-boxed look, or an accepted risk. I'll also say how each claim would be checked, and list any connections to other components that need their own look.
