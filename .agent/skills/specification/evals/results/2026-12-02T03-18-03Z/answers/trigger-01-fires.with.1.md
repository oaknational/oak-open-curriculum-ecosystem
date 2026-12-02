I can't tell which component you mean, so I haven't written the specification yet. The working directory is empty and the repository has no commits and no source files. All it contains is a `.gitconfig`, so there's nothing to read or base it on.

To write it, I need:

1. **Which component, and what it is for.** Give me a name and a sentence or two about its job, or a file path, or paste the code, interface or schema.
2. **What you'll use the specification for.** It could be for discussion, for building it, for connecting it to something else, or for running it in production. This decides how much detail and evidence each requirement needs.
3. **Anything that already describes it.** For example code and tests, an API or schema definition, tickets, design notes, or a list of known failure cases. If something already defines part of it, the specification will point to that rather than repeat it.
4. **Who decides.** Whose approval makes a requirement binding, as opposed to a proposal.

Once I have that, the specification will contain:
- one example that succeeds and the cases that go wrong (bad input, partial failure, an out-of-date dependency, conflicting sources)
- each requirement with its conditions, who is responsible, and limits that can be checked
- what happens when it fails and how it recovers
- what is deliberately left open, and what no user of the component may rely on
- each unknown marked as blocking, to be investigated, or an accepted risk
- the connections to other components that matter
- how each requirement will be checked

If you only have a rough idea, describe it and I'll start from the smallest version that holds up. I'll mark anything I'm guessing as a proposal, not a requirement.
