I can't start this yet. The working directory (`<workspace>`) is empty, and the repository above it holds only a `.gitconfig` and has no commits. I found no service contract, specification, schema, code or tests that could rely on the old condition. Your message also doesn't say which condition changed.

To revise the spec and trace what depends on the old condition, I need:

1. **The specification:** a file path or repo where the service contract lives, or paste it. If it doesn't exist yet, I'd be writing a new one, not revising it.
2. **The change:** the old wording, the new wording, and who authorised it (for example, "the 99.9% availability SLO is now 99.5%, measured monthly instead of quarterly, per the platform team").
3. **Where the dependants live:** the consumers, other specs, client code, tests, runbooks or SLO dashboards that might rely on the old condition. These could be in this repo, other repos or an index of consumers.
4. **What the revised spec is for:** discussion, implementation, integration with a particular consumer, or operation.

Once I have these, I'll:
- revise the condition and record whether each change is compatible: what it means, how the service behaves, who has authority, and what evidence backs it
- keep the old identifiers and map them to the new ones
- list every place that relies on the old condition and whether it still holds
- point out any consumer link (seam) that needs a separate compatibility check
