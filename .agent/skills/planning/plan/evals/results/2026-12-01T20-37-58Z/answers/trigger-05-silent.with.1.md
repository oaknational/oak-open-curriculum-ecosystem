I can't start the specification yet because I don't know which component you mean. The working directory (`<workspace>`) has no files and no commits, so there's no code, schema, tests or notes to work from.

To write it, I need:

1. **The component.** Its name and what kind of thing it is (API, service, library module, data set, agent behaviour, UI component, etc.), plus where it lives if it's somewhere other than this directory.
2. **The task.** Is this a new specification, a fix to an existing one, or an update after something changed? If one exists, point me to it.
3. **What it's for.** Will the spec be used for discussion, building it, connecting it to something else, running it in production, or backing up a specific claim? That decides how detailed it needs to be and when it's finished.
4. **Your source material.** Paste or link anything that already describes it: interface definitions, code and tests, design notes, tickets. Even a few sentences on what it does and who depends on it is enough to begin.

Once I have that, the spec will cover:
- one example where everything works and the cases where it fails
- what the component must do and must not do, under which conditions, including how it behaves on errors and recovers
- what is deliberately left open, which nothing else should depend on
- the open questions, each marked as blocking, to be investigated, or an accepted risk
- the other components it depends on or connects to
- how each requirement will be checked
