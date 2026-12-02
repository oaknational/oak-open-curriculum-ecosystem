I can't write the spec yet because I don't know which component you mean. The working directory (`<workspace>`) is an empty git repo with no commits, and your message doesn't name the component. If I wrote one anyway, it would be a made-up spec for a made-up subject.

To write it, I need:

1. **The component:** its name, what kind of thing it is (service, API, library module, UI component, data pipeline, agent behaviour…), and a sentence or two on its purpose.
2. **What the spec is for:** discussion, implementation, integrating with something else, or running it in production. This decides how much detail it needs.
3. **Any existing material:** notes, a design doc, an interface definition or schema, a ticket, or code somewhere else. Paste it or give me a path. The spec will point to those as the authoritative source rather than copying them.
4. **What you already know:** anything already decided, what it must never do, and what it depends on or talks to.

Even a rough paragraph is enough to start. I'll write one concrete success case and its failure cases first. Then I'll turn them into testable requirements, each with its conditions, failure behaviour and how it'll be checked. I'll also list what's deliberately left open, and mark the unknowns as either blocking or safe to leave for now.
