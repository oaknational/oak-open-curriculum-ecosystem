I can't write this yet because I don't know which component you mean. Your message says "this component" without naming one, and the working directory (`<workspace>`) is empty: there's no code, schema, tests or docs to work from. I haven't written anything, because guessing what the component is would produce obligations nobody actually agreed to.

To write it, I need:

1. **Which component, and what kind of thing it is.** For example a service, an API, a library module, a data pipeline or an agent behaviour. A path, a repo, or a paragraph describing it all work.
2. **What it's for and who relies on it.** Who calls it or depends on its output, and what they need it to guarantee.
3. **What already describes it.** Code, an interface definition or schema, tests, a design doc or tickets. Anything that already defines part of the behaviour stays the source for that part, and the spec will link to it rather than restate it.
4. **What the spec will be used for.** A spec meant for discussion can leave more open than one meant for implementation, integration with another team, or running it in production.
5. **Optional: who decides.** If someone owns the final say on what it must guarantee, or there are limits it must meet (time, volume, regulation), tell me.

Once I have that, you'll get:
- One example where it works as intended, plus the cases that should break it: bad input, a partial failure, a dependency that's down or out of date, two sources of authority that disagree.
- Its obligations, each stated as: under these conditions, it must or must not do this observable thing, within these limits, and here is what happens when it fails and how it recovers.
- What it must keep true (state, data integrity, ordering, privacy) and what it's free to vary, which no caller should rely on.
- Each open question marked as a blocker, a time-boxed investigation, or a risk someone has accepted.
- How each important promise will be checked.
- A list of its connections to other components. Checking whether each side's guarantees actually fit the other's is a separate job, so I'll list those rather than settle them.

If you point me at a path or repo, I'll read what's there first and work from that.
