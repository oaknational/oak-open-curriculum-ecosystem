I can't start this yet because I don't know which component you mean. The working directory (`<workspace>`) is empty, and your message doesn't name one. A specification has to be about a specific thing, and I'd only be guessing if I wrote one now.

To write it, I need:

1. **The component.** What is it called, and what kind of thing is it (service, API, library module, data set, agent behaviour, etc.)?
2. **Where it's defined now.** Point me at any code, schema, interface definition, tests or design notes, or paste them in. If nothing exists yet, a few sentences on what it's for will do.
3. **What the spec is for.** Is it for discussion, building it, connecting it to something else, or running it in production? That decides how much detail it needs.
4. **Create, repair or revise.** Is this a new spec, a fix to an existing one, or an update because a requirement or condition changed? If it's a revision, tell me what changed.
5. **Who decides.** Who approves the obligations, if that's anyone other than you?

Once I have those, I'll write one worked example of the component succeeding and a few failure cases. Then I'll set out what it must do, what it must preserve and what is left open, plus the gaps that are still unresolved and how you'd check each obligation. I'll keep it scaled to the size of the component.
