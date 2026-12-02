I can't write this yet because I don't know which component you mean. The working directory (`<workspace>`) has no files and the repository has no commits, so there's no code, schema or notes to work from. Guessing would mean inventing requirements and presenting them as yours.

Please send:

1. **The component:** its name, and whether it's a service, API, library module, UI component, data pipeline or something else.
2. **Its purpose:** what it's for and who or what calls it.
3. **Who will use the spec:** for discussion, for building it, or for connecting it to other parts of the system. This decides how detailed it needs to be.
4. **Any existing material:** design notes, a ticket, an interface sketch, a schema, or a description of the parts it talks to. If it's somewhere I can open, a file path is enough.

Once I have that, I'll write the spec in this order:
- one example of the component working correctly, and examples of it failing (bad input, partial failure, out-of-date dependency)
- the requirements, each giving the conditions, what the component must or must not do, and how it fails and recovers
- what is deliberately left unspecified
- the open questions and how each is handled
- how each important requirement will be checked
- how it connects to the parts it depends on
