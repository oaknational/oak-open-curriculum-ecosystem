I can't tell which component you mean. The working directory (`<workspace>`) has no files and no commits, and nothing earlier in our conversation names one. A specification has to start from a named subject and what already exists for it, so I haven't written anything yet.

To start, I need:

1. **The component:** its name and what kind of thing it is, such as a service, API, library module, data set or UI component. A path or repo also works if it's somewhere else.
2. **Create, repair or revise:** a new spec from scratch, fixing an existing spec, or tracing one changed requirement through everything that depends on it.
3. **What the spec is for:** discussion, implementation, integration with another system, operation, or backing a specific claim. This sets how detailed it needs to be.
4. **Existing material:** any interface definitions, schemas, code and tests, design notes or tickets that already describe it. I'll link to those rather than duplicate them.

Once I have that, the spec will include:
- one example where things go right, plus cases where they go wrong
- what the component must do and preserve, each with its conditions and failure behaviour
- what it may do and what's deliberately left open
- where it depends on other components
- how each requirement will be tested
- the open questions, each marked as blocking, needing a short investigation, or accepted as a known gap
