I can't write it yet because I don't know which component you mean. The working directory (`<workspace>`) is an empty git repository with no files and no commits, so there's no code, schema, design note or earlier spec to work from. "This new component" doesn't point to anything I can see.

Rather than invent a subject, I need a few things from you:

1. **What the component is.** Its name, its kind (service, API, library module, data set, UI component, agent behaviour…), and a sentence or two on what it's for.
2. **What the spec will be used for.** Discussion, implementation, integration with other systems, or running it in operation. This sets how much detail it needs.
3. **Any existing material.** A design doc, ticket, interface sketch, notes, or the path to code that lives somewhere else. Paste it or give me the location.
4. **What it depends on or connects to.** Other components, people or external services it relies on, plus any known limits such as performance, security or regulatory requirements.
5. **Where to save it,** if you have a preference (for example `docs/specs/<name>.md` in this repo).

Even a short paragraph is enough to start. I'll begin with one example where it works and the cases where it fails, then write what it must and must not do. Anything still unknown will be listed openly rather than left blank.
