I can't write this specification yet because I don't know which component you mean. The working directory (`<workspace>`) has no files, and your message doesn't name one, so there's no code, schema, tests or notes to work from.

To write it, I need:

1. **The component.** Give me its name and what kind of thing it is (service, API, library module, data pipeline, agent behaviour, etc.), and either a path to it or a description of it.
2. **What already exists.** That could be code, an interface definition, a schema, tests, a design doc or rough notes. If nothing exists yet, I'll write a new spec; if a spec already exists, I'll fix or update it and keep its existing IDs.
3. **What the spec is for.** For example: talking through the design, building it, connecting it to something else, or running it in production. This decides how detailed and how rigorous it needs to be.
4. **Who decides.** Who has the final say on what it must do, for example you, a team, an upstream standard or a regulator.

Once I have those, the spec will include:
- one example where it works and the ways it can go wrong
- what it must do and must not do, and under what conditions
- what's deliberately left open
- what's still unknown and how each unknown should be handled
- the places where it depends on other components
- how each requirement will be checked

If you just have a rough idea, describe it in a few sentences and I'll draft the smallest useful spec from that.
